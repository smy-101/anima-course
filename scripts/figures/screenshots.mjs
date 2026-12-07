#!/usr/bin/env node
/**
 * 界面截图：用 Windows 上的 Chrome（无头模式）打开本机 ComfyUI 前端，把画面摆成课程需要的样子再截。
 *
 *   node scripts/figures/screenshots.mjs                         # 全部能拍的
 *   node scripts/figures/screenshots.mjs --only setup-ui,l0-pipeline
 *   node scripts/figures/screenshots.mjs --list
 *   DESKTOP_CDP=9222 node scripts/figures/screenshots.mjs --only setup-missing
 *
 * 前提：Comfy Desktop 已开着（127.0.0.1:8188，WSL 镜像网络下直连），Windows 装了 Chrome。
 * 通用的小工具（看一眼界面、执行一段页面脚本、连 Desktop 窗口）在 comfyui skill 里：
 * ~/.agents/skills/comfyui/scripts/ui.mjs；接口与守则见该 skill 的 §8。
 * 零依赖：Node 22+ 自带 WebSocket / fetch，走 Chrome DevTools Protocol。摆位都在页面里用 ComfyUI
 * 前端自己的接口做（app.loadGraphData / app.graph.unpackSubgraph / convertToSubgraph / 发布子图），
 * 所以截出来的就是学习者照课程操作会看到的画面。
 *
 * 环境变量：
 *   CHROME_EXE    Windows 上 Chrome 的路径（默认 C:\Program Files\Google\Chrome）
 *   COMFYUI_URL   默认 http://127.0.0.1:8188
 *   DESKTOP_CDP   设了就不另起 Chrome，改连 Comfy Desktop 的调试端口（Electron 带
 *                 --remote-debugging-port=<端口> 启动）。目前没有图用它：setup-missing 2026-11-29 起改在无头 Chrome 里拍
 *                 （Desktop 和浏览器的界面几乎一样，见 comfyui skill §6 第 19 条）。
 *   COMFYUI_OUTPUT_DIR  ComfyUI 输出目录在 WSL 里的路径（默认 D:\Comfy-Desktop\ComfyUI-Shared\output）。l0-output-folder 按它列文件
 *   COMFYUI_USER_DIR    ComfyUI 的 user/default 在 WSL 里的路径（默认 D:\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI\user\default）。l0-tab-renamed 拍完删 workflows/L0.json
 *   SITE_URL_LOCAL      站点 dev / preview 的地址（默认 http://127.0.0.1:4322）。l0-lab-log* 截的是站点自己的页面，要先把它跑起来
 * *
 * Chrome 用独立的临时配置目录（Windows 的 %TEMP% 下），跑完即删：不碰平时用的浏览器，也不改
 * ComfyUI 的服务端状态（comfy.settings.json、workflows/、subgraphs/ 每次跑完都与开跑前比对，不一致就报）。
 * 例外有三处：review-library 把子图发布到节点库，会在用户数据里留下一个 Anima T2T 蓝图（不想要就在
 * Desktop 的节点库里删掉）；l0-tab-renamed 走真实的保存流程，写到 workflows/L0.json，拍完由脚本删掉
 * （服务端没有删除接口，直接删文件；目录用 COMFYUI_USER_DIR 指定）；真出图的几张在出图前 POST /free
 * 清执行缓存（不卸模型）——同一张图刚跑过的话全部节点命中缓存，会瞬间完成、没有进度条。
 * l8-filenames 会真的跑 3 次放大（每次约 1 分钟），产物在 ComfyUI 的 output/Anima/ 下。
 * l0-running / l0-seed-* / l0-prompt-b 要真出图（L0 每张约 30 秒），产物是 output/Anima/L0_00001_.png 起
 * 的五张（输出目录用 COMFYUI_OUTPUT_DIR 指定）：l0-running 连着拍 l0-png-restored、l0-output-folder，
 * l0-prompt-b 连着拍 l0-canvas-final，其余各自一次。
 *
 * 01-01 的步骤图（l0-*）每张开头都 fresh()：重新打开页面、注入辅助函数，上一张留下的标签页、弹层、
 * 标注都不串。弹层（搜索框、下拉、种子菜单、保存对话框）用 CDP 原生输入触发（Page.click / key /
 * insertText，和学习者的动作一样），静态画面（节点、数值、连线）照旧用 app.loadGraphData 摆。
 *
 * 00-01 的步骤图（setup-*，2026-11-29）同样每张 fresh()（只有 setup-refreshed 例外，它要留着标签页和提示条），另外三条规矩：
 *   - 设置页只截不点开关：Nodes 2.0 的开关是服务端设置（作者机器上开着），「关着的样子」用页面里加的一条样式画
 *     （styleNodes2SwitchOff），不点它、不写 comfy.settings.json；
 *   - 「第一次加载缺模型」的两张（setup-template、setup-missing）靠 before 钩子拦下 /object_info（Page.interceptJson），把四个模型文件从
 *     加载器的下拉列表里拿掉，前端就标出缺模型，文件名还是真的；不碰模型文件、不写设置。顶部「发现 N 个问题」的提示条走快路（不等任务队列浮层挂载；
 *     票 08 冷跑实测它不会自己消失，加载 76 秒后还在，点「查看详情」或它的 × 才收）；
 *   - setup-refreshed 拍的是学习者按 F5 之后真实看到的样子：前端自带的工作流加“xx 缺失”提示条，不是空画布（票 08 冷跑发现的，原因见该条注释）；
 *   - setup-running 走模板浏览对话框加载（和学习者一样）、种子按钮选「固定值」、点「运行」真出图（约 30 秒），产物是
 *     output/Anima_0000N_.png（模板前缀 Anima 没有斜杠，直接落在输出目录下），拍完删掉；拖回画布的那张把产物复制到
 *     %TEMP% 改名成学习者第一次出图的 Anima_00001_.png 再用 Input.dispatchDragEvent 拖（新标签页叫 Anima_00001_，不带 .png）。
 *     仓库文件列表（setup-download-files）是无头 Chrome 开 huggingface.co 截的四张拼页（模型卡 split_files 下的三个子文件夹，加 LoRA 仓库
 *     Anima-Official-LoRAs 的根目录：模板子图里的 turbo_lora 在那里，模型卡里没有）；目录树和输出目录列表是画出来的。
 *   - 导航前先 closeWorkflowTabs()：点过「查看详情」、拖过 PNG、挪过视图的标签页算已修改，beforeunload 会挡住 Page.navigate。
 *
 *
 * 01-02 的步骤图（l1-*，2026-11-30）：起点是学习者照 01-01 存的 L0（l0All 的终值）。走真实路径的十来张（installL0 / removeL0 这对钩子）先把 L0.json 放进服务端的
 * workflows/（用户本来就有 L0.json / L1.json 就不拍），再像学习者一样点侧栏「工作流」、在 L0 标签页上点右键「另存为」（CDP 的右键要带 buttons 位）、从模板浏览
 * 进子图（点节点底部的「进入子图」，双击进不去）、点面包屑的第一段退出来、关模板标签页时点「仍然关闭」。静态画面用 l1Stage 摆：L1 = L0 + 10 个节点（id 40–49），
 * K采样器 / VAE解码 / 保存图像 往右挪 640 腾出两列（和官方模板一个排法），按步骤取节点子集、连线和「控件已拖成输入口」的状态；拖成输入口的两张用 CDP 真拖
 * （Page.drag 的 hook 在松手前截图）。五张真出图走 Run 栏「运行」：产物 output/Anima/L1_0000N_.png，Turbo / Full 两张和参照逐字节比（参照由 ensureTurboFullRefs 从
 * l1-turbo-vs-full 的 .api.json 两路各接一个 保存图像 现出，落在 figures-out/t10-refs/），2:3 那张和 figures.py 的 l1-ratio-2-3 比，拍完删产物。
 * 实验记录本两张照 01-01 的办法（labScan 的变量选「模型 / LoRA（强度）」）。
 *
 * 02-01 的步骤图（l2-*，2026-12-01）：起点是学习者照 01-02 存的 L1（l2-stage.mjs 的 L1_LEARNER），各步的工作流状态由 l2Stage / l2LabelStage 给；走真实路径的 16 张
 * （侧栏「工作流」点 L1、右键「另存为」、拔线、接多条线、拖到控件上、Ctrl 点选、粘分支）用 CDP 真拖真按键；七张真出图走 Run 栏「运行」。
 *
 * 03-01 的步骤图（l3-*，2026-12-02）：起点同 02-01，各步的工作流状态由 l3-stage.mjs 的 l3Stage(step) 给。开跑前把 output/Anima/L0_00001_.png 复制到服务端 input/（l3-input-folder
 * 按它列文件、核 sha256，拍完删）。走真实路径的：侧栏「工作流」点 L1、右键「另存为」L3（installL1L3 / removeL3 管学习者的 L1.json）、搜索框加 加载图像 和第二个 K采样器
 * （addViaSearch：回车后节点贴着鼠标走，读它的 pos 再把鼠标挪过差值放下）、加载图像 的选图面板（点「已导入」、搜文件名、点缩略图）、「显示高级输入」、把 创建列表 拖到 降噪 上、
 * 拔线（Esc 之后数字框回来）、六处顶掉（replaceLinkShot：拖到接着线的输入圆点上松手，核连线数不变、那条输入的来源换了）、拨 布尔值、UNet名称 下拉选 Aesthetic、
 * 种子框改 11 / 42、种子菜单选「固定值」、数字框 Ctrl+A 输入回车、文本框 Ctrl+A 粘提示词。五张真出图走 Run 栏「运行」（l3RunShot：产物 output/Anima/L3_0000N_.png，拍完删），
 * 三张单图和页尾 figures.py 那三张逐字节比，两张网格没有参照（compare-grids.mjs 逐格缩到 512 和页尾五张比）。实验记录本六张逐张累积（labL3）。
 * 坑：浮点数 只认一位小数（输 0.35 回车变 0.4，课文按界面改）；搜索框弹在视口正中、和松手点无关；上下隔 800 以上的两个节点拖线要用 1250 高的视口（起点出了视口就拖不起来）。
 *
 * 03-02 的步骤图（l3l-*，2026-12-03）：起点是学习者照 03-01 存的 L3（l3l-stage.mjs 的 L3_LEARNER），各步的工作流状态由 l3lStage(step) 给。开跑前把 output/Anima/L0_00001_.png 复制到服务端 input/
 * （L3 里 加载图像 要显示它，拍完删）。走真实路径的：侧栏「工作流」点 L3、右键「另存为」L3_lora（installL3Lora / removeL3Lora）、拨 布尔值、五处顶掉、搜索框加节点（两个 LoRA加载器、每列第一个 浮点数 /
 * 字符串、绘制文字覆盖）、LoRA名称 下拉真点选、Ctrl+A 输入回车、粘提示词、按住 Ctrl 点两个 + Ctrl+B 真按键（核 mode 4 / 0 和 Bypassed 角标）、拖成输入口、拔线、拖 图像表格 / 保存图像 的标题栏。
 * 真出图七次走 Run 栏「运行」（l3lRunShot：Ctrl+B 那四张用 mode 4 摆忽略状态后提交，产物 output/Anima/L3_lora_0000N_.png，拍完删），四张单图和 API 直出的参照
 * （figures-out/coldrun/l3lxx/refs/，refs19.py 出的，不入库）逐字节比，prompt 里 K采样器 的 模型 来源按 expect 核。实验记录本五张逐张累积（labL3L）。
 *
 * 03-03 的步骤图（t2t-*，2026-12-03）：起点同 02-01（学习者照 01-02 存的 L1），各步的工作流状态由 t2t-stage.mjs 的 t2tStage(step)（第 10–31 步，L1_subgraph）/ t2tWorkflow(step)（第 32–50 步，新工作流 T2T）给；
 * 子图定义抄自票 21 起草时走真实路径存下的 L1_subgraph-p21.json，「刚收成」的样子由它去掉后五个提升得到、再按前端的办法一个个推回去。走真实路径的：侧栏「工作流」点 L1、右键「另存为」L1_subgraph、
 * 点 × 收面板、「适应视图」、拖画布、Ctrl+A、按住 Shift 点标题栏（Page.click 的 modifiers 8）、点「将选区转换为子图」、双击标题改名、点标题 → 「编辑子图组件」→ 右面板点眼睛提升（滚轮滚面板）、
 * 搜索框加 Markdown Note / 蓝图副本 / 分辨率选择器 / 保存图像、双击便签正文粘全文、拖便签右下角、「发布子图」→「确认」、「+」、Ctrl+S 输 T2T、显示高级输入、三条线真拖（前两条拖到控件行上变输入圆点）、前缀、拨开关。
 * 两张真出图走 Run 栏「运行」（t2tRunShot：产物 output/Anima/T2T_0000N_.png，拍完删），成品和 output/Anima/L0_00001_.png 逐字节比、Turbo 试稿和 01-02 的 t10-refs/turbo.png 逐字节比，prompt 里核布尔值 / steps / cfg / Turbo LoRA。
 * 服务端：installT2T / removeT2T 管学习者的 L1.json 和另存 / Ctrl+S 写出来的 L1_subgraph.json / T2T.json；发布那几张要把作者机器上已有的 subgraphs/Anima T2T.json（review-library 那张 2026-11-28 留下的）
 * 挪到 figures-out/coldrun/l3bxx/baseline/Anima-T2T-p22.json、拍完放回并核 sha256；发布出来的那份存成 baseline/Anima-T2T-22.json，第 34 步起搜蓝图的几张把它装进节点库（before 装、after 卸）。
 * 坑（comfyui 技能 §6 第 38 条）：搜索框输完字、回车之前不能动鼠标——挪进对话框就悬停到某一行，回车加的是那一行（第 39 步加成了 SaveImageTextDataSetToFolder）；
 * 刚放下的节点还选着时它的工具栏会盖住旁边的行，拖线之前先在空白处点一下；右面板的「适应视图」不扣面板，保存图像 在面板后面要点第 5 步往左拖画布。
 *
 * 03-04 的步骤图（l4-*，2026-12-04）：起点是学习者照 03-03 存的 T2T（l4-stage.mjs 内嵌的 T2T_BASE，d35d4b59…），各步的工作流状态由 l4Stage(step) 给；走真实路径的：侧栏「工作流」点 T2T、
 * 右键「另存为」L4、点「进入子图」、点 × 收「工作流」面板、往左拖画布、把内层圆点拖到括号灰点上（五次，灰点容差 ±5 px）、括号上滚轮、双击括号右边的名字改显示名（div.graphdialog 小框，四次）、
 * 点面包屑回外面、空白处滚轮缩小、搜索框加节点、拖线、拖到控件上变输入口、下拉点选、数字框 Ctrl+A 输入回车、「显示高级输入」、种子菜单选「固定值」、拔线、Delete 删节点。
 * 四次真出图走 Run 栏「运行」（l4RunShot：路线 A 出图前 POST /free 清缓存，底图重出、Anima T2T 上有进度条；B / C / 扫描不清缓存，底图走缓存、进度条在外面的 K采样器 上；产物 output/Anima/L4_*.png 拍完删，
 * 另存 figures-out/l4-front/<tag>/ 只给票 26 对照；扫描的拼图另存 figures-out/l4-denoise-grid/ 进站；A / C 两张页尾参照由 figures.py 的 fig_l4b 改 像素数量 2.25 重出）。服务端：installL4 / removeL4 管学习者的 T2T.json 和另存写出来的 L4.json；
 * 这一课不发布蓝图，作者的 subgraphs/Anima T2T.json 不动。坑见 comfyui 技能 §6 第 40 / 41 条。
 *
 * 03-05 的步骤图（l4-*，2026-12-05；id 不与 03-04 重复）：起点是学习者照 03-04 存的 L4（l4l-stage.mjs 内嵌的 L4_BASE，8e9ec5f4…，存下时的视图 61.6%），各步的工作流状态由 l4lStage(step) 给；
 * 走真实路径的：侧栏「工作流」点 L4、右键「另存为」L4_2048、点 × 收「工作流」面板（installL4L / removeL4L 管学习者的 L4.json 和另存写出来的 L4_2048.json）、搜索框加十个节点
 * （缩放Latent / LoRA加载器（仅模型）/ K采样器 / VAE解码（分块）/ 保存图像 ×3 / 锐化图像 / 图像裁剪 / UltimateSDUpscale）、拖线（含 Anima T2T 输出圆点再拖第二条、第 43 步拖到接着线的输入圆点上顶掉）、
 * 下拉真点选（bislerp / highres LoRA / Chess）、数字框 Ctrl+A 输入回车、图像裁剪 面板里的四个数、「显示高级输入」、种子菜单选「固定值」、Ctrl+B 真按键（核 mode 4 / 0 和 Bypassed 角标）、
 * 第 59 步在存下时的视图上真拖画布。六次真出图按课文顺序走 Run 栏「运行」（l4lRunShot：第一次清缓存约五分钟、队列浮层留着；不挂 LoRA / LoRA 恢复各两分钟；锐化 / 裁切几秒（fast，× 红抓没抓到记日志）；分块放大一分半；
 * 产物 output/Anima/L4_*.png 整批跑完再删，另存 figures-out/l4-front/<tag>/ 只给票 29 对照；L4_2048_00001_ 对页尾 l4-two-stage 的原图逐字节比、只比不换；
 * l4-lora-2048 / l4-sharpen（2048² 脸部裁剪）/ l4-crop-result / l4-tiled 四张结果图在 after 钩子里登记进 figures-out/<id>/，prepare-site.mjs 的 MAP 按 <id> 登记）。
 * 0.47.2 起全新配置目录前两次访问自动打开的 Comfy Agent 面板在 fresh() 里关掉。坑见 comfyui 技能 §6 第 47 条。
 *
 * 04-01 的步骤图（l5-*，2026-12-06）：起点是学习者照 03-03 存的 T2T（l5-stage.mjs 内嵌的 T2T_BASE，d35d4b59…，存下时的视图 82%），各步的工作流状态由 l5Stage(step) 给；
 * 走真实路径的：侧栏「工作流」点 T2T、点 × 收「工作流」面板、右键「另存为」L5（installL5 / removeL5 管学习者的 T2T.json 和另存写出来的 L5.json）、空白处滚轮向下滚四下缩到 56%、
 * 点「进入子图」（三次）、按住 K采样器 的标题栏往下拖、子图里搜索框加 应用 Anima LLLite / 加载模型补丁（回车后挪差值再点，核子图里最后一个节点的 type 和位置）、子图里拖三条线（第三条顶掉 切换 直连的：
 * 核子图里连线数不变、K采样器 的 模型 换成从 应用 来）、把 应用 的 图像 输入圆点拖到输入括号最下面的灰点上露 image 口（核子图定义的 inputs 多一项、内层多一条线）、点面包屑回外面（三次）、
 * 选中 Anima T2T →「编辑子图组件」→ 右面板滚到最下面点「应用 Anima LLLite strength」的眼睛（核实例 inputs 多一项 strength、最下面多一栏数字框）、外面搜索框加 加载图像（输入目录只有 L0_00001_.png 时自动选上）/
 * Canny边缘检测 / 反转图像 / 预览图像 / 获取图像尺寸 / 图像对比 / 预览图像 #2 并放下、拖线（含从输出圆点再拖第二条、width / height / image / image_a 四处顶掉）、数字框 Ctrl+A 输入回车（两个阈值 0.17 / 0.45、三个 浮点数 0.8 / 1.0 / 1.2、前缀四次）、
 * 搜索框「蓝图」页签搜 Depth Anything 点 Image Depth Estimation (Depth Anything 3) 那一行放下（核新节点的 type 是蓝图 uuid、定义多了一个）、子图里 加载模型补丁 的 名称 下拉真点选（depth-1 / 换回）、
 * 创建列表 接三个 浮点数（核口数接满才多一个）、列表拖到 Anima T2T 最下面的 strength 圆点上（数字框没了）、拔线（拖到空白处 → 搜索框 → Esc，数字框回来显示 1.00）、鼠标放到 图像对比 上左右挪。
 * 四次真出图按课文顺序走 Run 栏「运行」（l5RunShot：Canny 那次先清缓存约 30 秒、图像对比 那次全缓存几秒（fast）、深度约 30 秒、扫描约一分半；产物 output/Anima/L5_*.png 整批跑完再删，另存 figures-out/l5-front/<tag>/ 只给票 32 对照；
 * L5_canny_00001_ 对页尾 l5-canny-result 的原图逐字节比、只比不换；跑完各加一个临时的 保存图像 存出控制图 / 深度图（走缓存几秒），控制图对 l5b-canny-control 只比不换、深度图和 L5_depth_00001_ 登记成 l5-depth-control / l5-depth-result；
 * 扫描的三张缩 512 拼成 l5-strength-scan 替换页尾 11-28 的旧版）。实验记录本四张逐张累积（labL5：先补 03-04 / 03-05 的 11 行 + 2 条基线）。坑见 comfyui 技能 §6 第 51 条。
 *
 * 调试：
 *   node scripts/figures/screenshots.mjs --eval probe.js     # 页面就绪后在页面里跑这段 async 函数体，打印返回值
 *   node scripts/figures/screenshots.mjs --run probe.mjs      # Node 侧的探测：模块默认导出 async (ctx) => {}，ctx 里有 page 和常用辅助函数，能用 CDP 原生输入
 *   SHOT_DEBUG=1 node scripts/figures/screenshots.mjs --only <id>   # 额外存一份整屏 <id>.full.png 并画出裁剪框
 *
 * 输出：figures-out/screens/<图 id>.png 与同目录 manifest.json（视口、前端版本、时间；每次跑完比对服务端
 * comfy.settings.json、workflows/、subgraphs/ 与开跑前是否一致）。之后由 prepare-site.mjs 转 WebP 并把 src 写进 frontmatter。
 */
import { spawn, spawnSync, execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { l2Stage, l2LabelStage, L1_LEARNER, L2_ID, LABEL_ID, SAVE_SHIFT } from './l2-stage.mjs';
import { l3Stage, L3_ID, L3_NEW, FLOATS_L3, TPL_A, NEG_OFFICIAL, TPL_E, NEG_E } from './l3-stage.mjs';
import { l3lStage, L3_LEARNER, L3L_ID, L3L_NEW, L3L_LINKS, FLOATS_SWEEP, FLOATS_G, FLOATS_C, STRINGS_L3L, GRID_SHIFT, STRENGTH_SLOT, PROMPT_BOTH, PROMPT_STYLE, STYLE_LORA, CHAR_LORA, PREFIX_L3L } from './l3l-stage.mjs';
import { t2tStage, t2tWorkflow, NOTE_TEXT, NOTE_BASELINE_LINE, NOTE_POS, NOTE_W_WIDE, SUBGRAPH_NAME, PREFIX_T2T, SG_ID, RS_ID, SAVE_ID, NOTE_ID, T2T_SG, T2T_RS, T2T_SAVE } from './t2t-stage.mjs';
import { l4Stage, OUTPUTS, OUTER_OUTPUTS, L4_NEW, L4_ID, ROUTE_A, ROUTE_B, ROUTE_C, PREFIX_A, PREFIX_B, PREFIX_C, PREFIX_DENOISE, PREFIX_GRID, UPSCALER, SG_ID as L4_SG_ID, RS_ID as L4_RS_ID, SAVE_ID as L4_SAVE_ID, IN_KS, IN_SWITCH, IN_POS, IN_NEG, IN_VAE, IN_DEC } from './l4-stage.mjs';
import { l4lStage, PREFIX_2048, PREFIX_NOLORA, PREFIX_SHARPEN, PREFIX_CROP, PREFIX_TILED, HIRES_LORA, DEFAULT_LORA, SG_ID as L4L_SG_ID, RS_ID as L4L_RS_ID, SAVE_ID as L4L_SAVE_ID, UPMODEL_ID, KS_B, LATUP_B, SAVE_B, L4_VIEW, L4L_VIEW, L4L_VIEW_UP, L4_DRAG_DOWN_PX, L4L_ID, L4L_NEW, SECOND_STAGE, POST, TILED } from './l4l-stage.mjs';
import { l5Stage, PREFIX_CANNY, PREFIX_DEPTH, PREFIX_STRENGTH, PATCH_ANY, PATCH_DEPTH, SG_ID as L5_SG_ID, RS_ID as L5_RS_ID, SAVE_ID as L5_SAVE_ID, IN_KS as L5_IN_KS, IN_SWITCH as L5_IN_SWITCH, IN_APPLY as L5_IN_APPLY, IN_PATCH as L5_IN_PATCH, SG_SLOT_IMAGE, SG_SLOT_STRENGTH, T2T_VIEW as L5_T2T_VIEW, L5_VIEW, L5_ZOOM_AT, L5_IN_VIEW, KS_DRAGGED_POS, BP_UUID, BP_NAME, BP_ID, L5_NEW, L5_ID, CANNY_ROUTE, DEPTH_ROUTE, SCAN } from './l5-stage.mjs';
import { l6Stage, readSidecar, PREFIX_FACE, PREFIX_UMBRELLA, PATCH_INPAINT, PROMPT_A, PROMPT_B, SG_ID as L6_SG_ID, SAVE_ID as L6_SAVE_ID, LOAD_ID, COMPARE_ID, ROW_DELETED, PILE_DELETED, LIST_ID, IN_KS as L6_IN_KS, IN_APPLY as L6_IN_APPLY, IN_PATCH as L6_IN_PATCH, IN_EMPTY as L6_IN_EMPTY, SG_SLOT_MASK, SG_SLOT_LATENT, SLOT_IMAGE as L6_SLOT_IMAGE_IN, SLOT_STRENGTH as L6_SLOT_STRENGTH_IN, SLOT_MASK as L6_SLOT_MASK_IN, SLOT_LATENT as L6_SLOT_LATENT_IN, L6_VIEW, GROW_ID, MASKPREVIEW_ID, VAEENC_ID, VAELOAD_ID, PAINTER_ID, EMPTY_ID, GETSIZE_ID, l6Pos, ROUTE_B_NEW, ROUTE_A_NEW } from './l6-stage.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'figures-out', 'screens');
const COMFY = process.env.COMFYUI_URL || 'http://127.0.0.1:8188';
const CHROME = process.env.CHROME_EXE || '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe';
const DESKTOP_CDP = process.env.DESKTOP_CDP ? Number(process.env.DESKTOP_CDP) : null;
/** SHOT_DEBUG=1：裁剪的图额外存一份整屏 <id>.full.png 并画出裁剪框；=2 再把藏面板时看到的 DOM 链打到输出。排坐标问题用 */
const DEBUG_LEVEL = Number(process.env.SHOT_DEBUG || 0);
const DEBUG = DEBUG_LEVEL > 0;
/** --dry：只做摆位和序列化、不提交出图（l8-filenames 用来看前端解析后的保存前缀） */
const DRY = process.argv.includes('--dry');
const DPR = 2;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** 出错退出前先把自己起的无头 Chrome 和临时配置目录清掉（Ctrl+C 也一样，见下面的 SIGINT） */
const die = (msg) => { console.error(msg); cleanupSync(); process.exit(1); };

// ---------- Chrome / CDP ----------
const winToWsl = (p) => {
  const m = /^([A-Za-z]):\\?(.*)$/.exec(p.trim());
  return m ? `/mnt/${m[1].toLowerCase()}/${m[2].replace(/\\/g, '/')}` : p;
};
let PROFILE_WSL = null;

async function freePort(start) {
  for (let p = start; p < start + 50; p++) {
    try { await fetch(`http://127.0.0.1:${p}/json/version`, { signal: AbortSignal.timeout(400) }); } catch { return p; }
  }
  die(`找不到空闲端口（${start} 起）`);
}

/** 按命令行参数只杀用这个临时目录的无头 Chrome（上次没退干净的那些；-EncodedCommand 免去引号转义） */
function killStrayChrome() {
  const ps = `Get-CimInstance Win32_Process -Filter "name='chrome.exe'" | Where-Object { \$_.CommandLine -match 'anima-course-shots' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }`;
  spawnSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { stdio: 'ignore', cwd: '/mnt/c' });
}
/** 同步清场：die() 和 Ctrl+C 用。正常路径走 closeBrowser() */
function cleanupSync() {
  try { killStrayChrome(); } catch { /* 没装 PowerShell 也只能这样 */ }
  if (PROFILE_WSL) { try { rmSync(PROFILE_WSL, { recursive: true, force: true }); } catch { /* 已经不在了 */ } }
}
process.on('SIGINT', () => { cleanupSync(); process.exit(130); });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.error(ev, e?.message || e); cleanupSync(); process.exit(1); });

async function launchChrome(port, width, height) {
  if (!existsSync(CHROME)) die(`找不到 Chrome：${CHROME}（用 CHROME_EXE 指定）`);
  const winTemp = execSync('cmd.exe /c echo %TEMP%', { encoding: 'utf8', cwd: '/mnt/c' }).trim();
  const profileWin = `${winTemp}\\anima-course-shots`;
  PROFILE_WSL = winToWsl(profileWin);
  killStrayChrome();
  await sleep(500);
  rmSync(PROFILE_WSL, { recursive: true, force: true });
  const args = [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profileWin}`,
    `--window-size=${width},${height}`, '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
  ];
  const child = spawn(CHROME, args, { detached: true, stdio: 'ignore' });
  child.on('error', (e) => die(`启动 Chrome 失败：${e.message}`));
  child.unref();
  for (let i = 0; i < 40; i++) {
    try { return (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(500); }
  }
  die('Chrome 没在 20 秒内起来');
}

class Page {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.listeners = new Set(); }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', () => rej(new Error('CDP 连接失败')), { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(`${m.error.message} ${m.error.data || ''}`)) : res(m.result);
      }
      if (m.method) for (const fn of this.listeners) fn(m.method, m.params);
    });
  }
  /** 等一个 CDP 事件（如 Page.loadEventFired）。要先调再触发，免得错过 */
  waitForEvent(method, timeoutMs = 30000) {
    return new Promise((res, rej) => {
      const fn = (name, params) => { if (name !== method) return; this.listeners.delete(fn); clearTimeout(timer); res(params); };
      const timer = setTimeout(() => { this.listeners.delete(fn); rej(new Error(`等 CDP 事件 ${method} 超时`)); }, timeoutMs);
      this.listeners.add(fn);
    });
  }
  /** 带超时的 CDP 调用。探测时全量连跑挂过一次（Page.navigate 之后紧接 Runtime.evaluate，某条调用没有返回，原因没定位），
   *  超时把它变成一个能 Catch 的错误，不至于让整个进程卡死 */
  send(method, params = {}, timeoutMs = 30000) {
    return new Promise((res, rej) => {
      const i = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(i); rej(new Error(`CDP ${method} ${timeoutMs / 1000} 秒没有返回`)); }, timeoutMs);
      this.pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } });
      try { this.ws.send(JSON.stringify({ id: i, method, params })); } catch (e) { clearTimeout(timer); this.pending.delete(i); rej(e); }
    });
  }
  /** retries 只给没有副作用的表达式用（等页面就绪、读状态）；超时了重发一次，迟到的回复按 id 对不上会被丢掉 */
  async evaluate(expr, { retries = 0, timeoutMs = 30000 } = {}) {
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, timeoutMs);
        if (r.exceptionDetails) throw new Error('页面脚本出错：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
        return r.result.value;
      } catch (e) {
        if (attempt >= retries || !/没有返回/.test(e.message)) throw e;
      }
    }
  }
  /** 调页面里的辅助函数（见 P）：window.__shot.<name>(...args) */
  call(name, ...args) { return this.evaluate(`window.__shot[${JSON.stringify(name)}](${args.map((a) => JSON.stringify(a)).join(',')})`); }
  /** 视口与像素比（默认 DPR；实验记录本那两张在 FIGURES 里给 dpr: 1） */
  /** 导航：Page.navigate 偶尔永远不返回（Chrome 的毛病），所以不等它的回复，靠 load 事件确认导航完成 */
  async navigate(url) {
    this.send('Page.navigate', { url }, 15000).catch((e) => console.log(`  （Page.navigate 没有返回，忽略：${e.message}）`));
  }
  async viewport(width, height, dpr = DPR) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });
    await sleep(700);
  }
  /**
   * 截图；clip 是视口内的 CSS 像素矩形，省略则整屏。返回 PNG Buffer。
   * 必须带 captureBeyondViewport: false：否则 Chrome 会把视口临时缩成裁剪尺寸，前端跟着重排，截到的就不是摆好的画面。
   */
  async capture(clip, debugId) {
    if (clip && DEBUG && debugId) {
      const c = JSON.stringify(clip);
      await this.evaluate(`(() => {
        const c = ${c};
        const d = document.createElement('div'); d.id = '__shot_clip';
        d.style.cssText = 'position:fixed;z-index:2147483600;pointer-events:none;box-sizing:border-box;border:3px dashed #ff3366;';
        Object.assign(d.style, { left: c.x + 'px', top: c.y + 'px', width: c.width + 'px', height: c.height + 'px' });
        document.body.appendChild(d);
        const r = app.canvas.canvas.getBoundingClientRect();
        const i = document.createElement('div'); i.id = '__shot_info';
        i.style.cssText = 'position:fixed;z-index:2147483600;left:8px;top:300px;color:#0f0;font:600 18px monospace;background:#000c;padding:8px;';
        i.textContent = 'canvas ' + JSON.stringify([r.left, r.top, r.width, r.height]) + ' ds ' + JSON.stringify([app.canvas.ds.scale, app.canvas.ds.offset]) + ' win ' + innerWidth + 'x' + innerHeight;
        document.body.appendChild(i);
        return true;
      })()`);
      const full = await this.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${debugId}.full.png`), Buffer.from(full.data, 'base64'));
      await this.evaluate(`(() => { document.getElementById('__shot_clip')?.remove(); document.getElementById('__shot_info')?.remove(); return true; })()`);
    }
    const r = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
    return Buffer.from(r.data, 'base64');
  }
  /** 调试：把页面 console.log 里带 __shot 前缀的行转到本进程 stdout */
  pipeConsole() {
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method !== 'Runtime.consoleAPICalled') return;
      const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (String(text).startsWith('__shot')) console.log('  [page]', String(text).replace('__shot ', ''));
    });
  }
  /** 拦截 URL 匹配 urlPattern 的 JSON 响应（Fetch 域，Response 阶段），用 mutate(json) 改完再放行；改不成就原样放行。返回撤销函数。
   *  00-01 的「第一次加载缺模型」靠它拿掉 /object_info 里四个模型文件的下拉项，不碰模型文件、不写服务端设置 */
  async interceptJson(urlPattern, mutate) {
    const onRequest = (method, params) => {
      if (method !== 'Fetch.requestPaused' || !params.responseStatusCode) return;
      const { requestId } = params;
      (async () => {
        try {
          const { body, base64Encoded } = await this.send('Fetch.getResponseBody', { requestId });
          const json = JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body);
          mutate(json);
          await this.send('Fetch.fulfillRequest', { requestId, responseCode: params.responseStatusCode, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify(json)).toString('base64') });
        } catch (e) {
          console.log(`  （拦截 ${urlPattern} 失败，原样放行：${e.message}）`);
          await this.send('Fetch.continueRequest', { requestId }).catch(() => { /* 已经放行过了 */ });
        }
      })();
    };
    this.listeners.add(onRequest);
    await this.send('Fetch.enable', { patterns: [{ urlPattern, requestStage: 'Response' }] });
    return async () => { this.listeners.delete(onRequest); await this.send('Fetch.disable').catch(() => { /* 页面已经不在了 */ }); };
  }
  // ---- CDP 原生输入：走浏览器的输入管线，页面收到的是 isTrusted 的事件，和点鼠标 / 敲键盘一样 ----
  mouse(type, x, y, extra = {}) {
    return this.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'none', pointerType: 'mouse', ...extra });
  }
  /** 点击：clickCount=2 且 button='left' 时浏览器会补 dblclick */
  async click(x, y, { button = 'left', clickCount = 1, modifiers = 0, delay = 40 } = {}) {
    await this.mouse('mouseMoved', x, y, { button: 'none', modifiers });
    await this.mouse('mousePressed', x, y, { button, clickCount, modifiers });
    await sleep(delay);
    await this.mouse('mouseReleased', x, y, { button, clickCount, modifiers });
  }
  async doubleClick(x, y, gap = 60) {
    await this.click(x, y, { clickCount: 1 });
    await sleep(gap);
    await this.click(x, y, { clickCount: 2 });
  }
  /** 从 (from.x, from.y) 按住左键拖到 (to.x, to.y) 松手。按下后要等 ≥ 100 ms 再动：立刻移动只算一次点击。
   *  hook：拖到终点、停住之后（松手之前）调一次，用来截「拖动中」的画面、读拖动中的 DOM；release 为假时不松手（调用方自己发 mouseReleased） */
  async drag(from, to, { steps = 14, settle = 140, hold = 120, hook = null, release = true } = {}) {
    await this.mouse('mouseMoved', from.x, from.y);
    await this.mouse('mousePressed', from.x, from.y, { button: 'left', clickCount: 1 });
    await sleep(settle);
    for (let i = 1; i <= steps; i++) {
      await this.mouse('mouseMoved', from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, { button: 'left', buttons: 1 });
      await sleep(25);
    }
    await sleep(hold);
    if (hook) await hook();
    if (release) await this.mouse('mouseReleased', to.x, to.y, { button: 'left', clickCount: 1 });
  }
  /** 画笔（04-02 的遮罩编辑器 / Painter）：在 points[0] 按下，逐点挪过去（每点 gapMs），在最后一点松开。button / buttons 都带上，页面收到的是按住拖动的 pointermove */
  async stroke(points, { gapMs = 16, settle = 120 } = {}) {
    const p0 = points[0], pn = points[points.length - 1];
    await this.mouse('mouseMoved', p0[0], p0[1]);
    await sleep(settle);
    await this.mouse('mousePressed', p0[0], p0[1], { button: 'left', clickCount: 1, buttons: 1 });
    await sleep(settle);
    for (let i = 1; i < points.length; i++) { await this.mouse('mouseMoved', points[i][0], points[i][1], { button: 'left', buttons: 1 }); await sleep(gapMs); }
    await sleep(settle);
    await this.mouse('mouseReleased', pn[0], pn[1], { button: 'left', clickCount: 1, buttons: 0 });
  }
  /** 按住 Ctrl 左键拖（04-02 的框选；空白处不带 Ctrl 拖是挪画布）：Ctrl 用 rawKeyDown 先按下（这版 Chrome 对不带文字的 keyDown 不记修饰状态，页面收到的 ctrlKey 是假的），拖完 keyUp */
  async dragCtrl(from, to, { steps = 20, settle = 140 } = {}) {
    const mod = { key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17, nativeVirtualKeyCode: 17, modifiers: 2 };
    await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...mod });
    await this.mouse('mouseMoved', from.x, from.y, { modifiers: 2 });
    await this.mouse('mousePressed', from.x, from.y, { button: 'left', clickCount: 1, modifiers: 2, buttons: 1 });
    await sleep(settle);
    for (let i = 1; i <= steps; i++) {
      await this.mouse('mouseMoved', from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, { button: 'left', buttons: 1, modifiers: 2 });
      await sleep(25);
    }
    await sleep(120);
    await this.mouse('mouseReleased', to.x, to.y, { button: 'left', clickCount: 1, buttons: 0, modifiers: 2 });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...mod });
  }
  /** 右键。按下要带 buttons 位（2）：不带的话页面收不到 contextmenu，标签页的右键菜单弹不出来（2026-11-30 实测） */
  async rightClick(x, y) {
    await this.mouse('mouseMoved', x, y);
    await this.mouse('mousePressed', x, y, { button: 'right', buttons: 2, clickCount: 1 });
    await sleep(40);
    await this.mouse('mouseReleased', x, y, { button: 'right', buttons: 0, clickCount: 1 });
  }
  /** key：'Escape' / 'Enter' / 's'；ctrl / shift / alt 为真时同时带 modifiers 位和按下的事件 */
  async key(key, { ctrl = false, shift = false, alt = false } = {}) {
    const KEYS = { Escape: { code: 'Escape', vk: 27 }, Enter: { code: 'Enter', vk: 13, text: '\r' }, Tab: { code: 'Tab', vk: 9 }, Backspace: { code: 'Backspace', vk: 8 }, Delete: { code: 'Delete', vk: 46 }, ArrowUp: { code: 'ArrowUp', vk: 38 }, ArrowDown: { code: 'ArrowDown', vk: 40 } };
    const k = KEYS[key] || { code: /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : key, vk: key.toUpperCase().charCodeAt(0), text: key };
    const modifiers = (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0);
    const base = { key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk, modifiers };
    if (ctrl) await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17, modifiers });
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16, modifiers });
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, ...(k.text && !ctrl ? { text: k.text, unmodifiedText: k.text } : {}) });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
    if (ctrl) await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17 });
  }
  /** 往当前焦点的输入框里插字（等价于输入法上屏；Vue 的 v-model 也能收到 input 事件）。全选后插字就是替换 */
  insertText(text) { return this.send('Input.insertText', { text }); }
  /** 把鼠标挪开，免得悬停提示入镜（新标签页会弹在鼠标下面） */
  async parkMouse(x, y) { await this.mouse('mouseMoved', x, y); await sleep(350); }
  /** 把浏览器所在机器上的文件拖放到页面的 (x, y)：Input.dispatchDragEvent，页面收到的是 isTrusted 的 drop，和从资源管理器拖放同一条路径（files 给 Windows 路径） */
  async dropFiles(files, x, y) {
    const data = { items: [], files, dragOperationsMask: 1 };
    await this.mouse('mouseMoved', x - 60, y);
    await this.send('Input.dispatchDragEvent', { type: 'dragEnter', x: x - 60, y, data });
    await this.send('Input.dispatchDragEvent', { type: 'dragOver', x, y, data });
    await sleep(300);
    await this.send('Input.dispatchDragEvent', { type: 'drop', x, y, data });
    await sleep(600);
  }
  close() { this.ws.close(); }
}

async function connectPage(port, url = 'about:blank') {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?${url}`, { method: 'PUT' })).json();
  const page = new Page(t.webSocketDebuggerUrl);
  await page.connect();
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  return page;
}

async function closeBrowser(port) {
  try {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((res) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', res, { once: true }); });
    ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
    await sleep(1500);
  } catch { /* 已经退了 */ }
  if (PROFILE_WSL) rmSync(PROFILE_WSL, { recursive: true, force: true });
}

// ---------- 页面里的辅助函数（整块注入为 window.__shot；只引用 app / LiteGraph / document） ----------
const P = {
  waitApp() {
    return new Promise((res, rej) => {
      const t0 = Date.now();
      const tick = () => {
        if (typeof app !== 'undefined' && app.graph && app.vueAppReady && document.querySelector('canvas')) return res(true);
        if (Date.now() - t0 > 30000) return rej(new Error('ComfyUI 前端 30 秒没就绪'));
        setTimeout(tick, 250);
      };
      tick();
    });
  },
  /** quick：提示条只活四五秒的那两张用，缩短三段等待（载入 800→300、改名 300→150、关旧标签页 400→200 毫秒） */
  async load(json, name, quick = false) {
    await app.loadGraphData(json, true, true, null, { showMissingNodesDialog: false, showMissingModelsDialog: false });
    await P.wait(quick ? 300 : 800);
    const ws = app.extensionManager.workflow;
    // 先改名再关别的标签页：关标签页会切换活动标签页，改在前面才稳。改完读回来核对，没改上就再试
    if (name) {
      for (let i = 0; i < 3; i++) {
        const act = ws.activeWorkflow;
        try { ws.renameWorkflow(act, name); } catch { /* 改不了标签名不影响截图 */ }
        await P.wait(quick ? 150 : 300);
        if ((ws.activeWorkflow?.path || ws.activeWorkflow?.name || '').includes(name)) break;
      }
    }
    const act = ws.activeWorkflow;
    for (const w of [...ws.workflows]) {
      if (w !== act && String(w.path || w.name || '').startsWith('workflows/')) await ws.closeWorkflow(w, true);
    }
    await P.wait(quick ? 200 : 400);
    return { nodes: app.graph._nodes.length, name: act?.path || act?.name };
  },
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  /** 关掉挡画布的东西：任务队列浮层、小地图、提示条（keepToasts 为真时留着提示条，00-01 的「发现 N 个问题」要看它）。返回浮层是否还在。
   *  只改页面里的样式，不点界面上的开关：那些开关会把设置写到服务端（comfy.settings.json），连带改掉 Desktop 里的界面。 */
  async cleanUi(keepToasts) {
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const buttons = () => [...document.querySelectorAll('button')];
    const clear = buttons().find((b) => /清除已执行|clear executed|清理队列|clear queue/i.test(label(b)));
    let queueOpen = !!clear;
    if (clear) {
      // 从“清除已执行”往上找到浮层的根：覆盖层本身 pointer-events:none，浮层是里面唯一可点的岛，
      // 所以走到父级变成 none 为止。保险：绝不藏含画布的元素（之前按定位方式找，一路走到了画布容器）
      let el = clear;
      while (el.parentElement && el.parentElement !== document.body) {
        const parent = el.parentElement;
        if (getComputedStyle(parent).pointerEvents === 'none' || parent.contains(app.canvas.canvas)) break;
        el = parent;
      }
      P.hide(el);
      if (window.__shotDebug >= 2) console.log('__shot queue panel chain ' + JSON.stringify((() => { const out = []; let e = clear; while (e && e !== document.documentElement) { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); out.push([e.tagName, String(e.className).slice(0, 50), cs.position, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); e = e.parentElement; } return out; })()));
      queueOpen = !!buttons().find((b) => /清除已执行|clear executed|清理队列|clear queue/i.test(label(b)) && b.getBoundingClientRect().width > 0);
    }
    P.hide(document.querySelector('.litegraph-minimap'));
    if (!keepToasts) document.querySelectorAll('.p-toast').forEach((e) => e.remove());
    await P.wait(400);
    return { queueOpen, found: !!clear };
  },
  /** 临时藏掉一个元素（记下来，resetUi 时恢复） */
  hide(el) {
    if (!el || !el.style) return false;
    if (!window.__shotHidden) window.__shotHidden = [];
    if (!window.__shotHidden.includes(el)) window.__shotHidden.push(el);
    el.style.setProperty('display', 'none', 'important');
    return true;
  },
  resetUi() {
    for (const el of window.__shotHidden || []) el.style.removeProperty('display');
    window.__shotHidden = [];
    document.getElementById('__shot_nodes2_off')?.remove();
    P.clearAnnotate();
    document.getElementById('__shot_clip')?.remove();
    document.getElementById('__shot_info')?.remove();
    return true;
  },
  /** 右侧属性面板：show=false 时在页面里藏掉（不写设置）。返回操作后是否可见 */
  rightPanel(show) {
    // 多选节点时面板的标签叫“节点 / 设置”而不是“参数”，所以用面板头部那个固定的“开关属性面板”按钮做锚点
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const anchor = [...document.querySelectorAll('button')].find((b) => /开关属性面板|toggle properties/i.test(label(b)))
      || [...document.querySelectorAll('[role=tab]')].find((e) => /^(参数|节点|Properties)$/.test(e.innerText.trim()));
    if (!anchor) return false;
    let panel = anchor;
    while (panel && panel.getBoundingClientRect().height < 500) panel = panel.parentElement;
    if (!panel) return false;
    // 外面可能还套着同尺寸的容器（带底色），只藏里层会留一条深色带：一直走到尺寸变了为止
    for (let guard = 0; guard < 4 && panel.parentElement; guard++) {
      const a = panel.getBoundingClientRect(), b = panel.parentElement.getBoundingClientRect();
      if (Math.abs(a.width - b.width) > 2 || Math.abs(a.height - b.height) > 2 || b.width > 700) break;
      panel = panel.parentElement;
    }
    if (show) { (window.__shotHidden || []).filter((e) => e === panel).forEach((e) => e.style.removeProperty('display')); return true; }
    P.hide(panel);
    return false;
    // （调试信息在 Node 侧打印：藏完之后最右边还露着什么）
  },
  deselect() { app.canvas.deselectAllNodes(); app.canvas.selected_group = null; app.canvas.setDirty(true, true); },
  /** 选中的节点 id（字符串）：Nodes 2.0 下选中状态在 canvas.selectedItems（SelectedItemsView），老版本是 selected_nodes */
  selectedIds() { const c = app.canvas; if (c.selectedItems) return [...c.selectedItems].map((x) => String(x.id)); return Object.keys(c.selected_nodes || {}).map(String); },
  /** 右侧属性面板的矩形（03-03）：从「开关属性面板」按钮往上找到高度 ≥ 500 的那层；rightPanelRect 会再走到同尺寸的外层容器，量出来是整窗 */
  t2tPanelRect() {
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const anchor = [...document.querySelectorAll('button')].find((b) => /开关属性面板|toggle properties/i.test(label(b)));
    if (!anchor) return null;
    let panel = anchor;
    while (panel && panel.getBoundingClientRect().height < 500) panel = panel.parentElement;
    return panel ? P.rect(panel) : null;
  },
  /** 文字匹配 re 的那个文字节点本身的矩形（比 byText 准：byText 会命中外层的大容器）和它所在元素的矩形 */
  textRect(re) {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!re.test(n.nodeValue || '')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const b = range.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom, text: n.nodeValue.trim(), el: P.rect(n.parentElement) };
    }
    return null;
  },
  /** 右侧属性面板的矩形（和 rightPanel 同一条找法，只读不改） */
  rightPanelRect() {
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const anchor = [...document.querySelectorAll('button')].find((b) => /开关属性面板|toggle properties/i.test(label(b)))
      || [...document.querySelectorAll('[role=tab]')].find((e) => /^(参数|节点|Properties)$/.test(e.innerText.trim()));
    if (!anchor) return null;
    let panel = anchor;
    while (panel && panel.getBoundingClientRect().height < 500) panel = panel.parentElement;
    if (!panel) return null;
    for (let guard = 0; guard < 4 && panel.parentElement; guard++) {
      const a = panel.getBoundingClientRect(), b = panel.getBoundingClientRect();
      if (Math.abs(a.width - b.width) > 2 || Math.abs(a.height - b.height) > 2 || a.width > 700) break;
      panel = panel.parentElement;
    }
    return P.rect(panel);
  },
  byType(t) { return P.activeGraph()._nodes.filter((n) => n.type === t); },
  node(id) { return P.activeGraph()._nodes.find((n) => n.id == id); },
  /** 节点上某个控件的值；子图节点里面那个节点的控件要传 innerId（子图里 promoted 的种子控件没有「自动更新该值」模式，它在内层 K采样器 上） */
  widget(id, name, innerId) {
    // 节点 id 在这版前端里有的是字符串（官方模板的 90、91），用 == 比
    const host = innerId != null ? P.node(id)?.subgraph?._nodes.find((x) => x.id == innerId) : P.node(id);
    return host?.widgets.find((x) => x.name === name)?.value;
  },
  /** 当前画布显示的图：进了子图就是子图本身 */
  activeGraph() { const ws = app.extensionManager.workflow; return ws.isSubgraphActive ? ws.activeSubgraph : app.graph; },
  /** 图坐标包围盒（不含标题栏那 30）；negative id 是子图的输入 / 输出虚拟节点，不算 */
  bbox(includeGroups, includeVirtual) {
    const g = P.activeGraph();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of g._nodes) {
      if (n.id < 0 && !includeVirtual) continue;
      x0 = Math.min(x0, n.pos[0]); y0 = Math.min(y0, n.pos[1]); x1 = Math.max(x1, n.pos[0] + n.size[0]); y1 = Math.max(y1, n.pos[1] + n.size[1]);
    }
    if (includeGroups) for (const gr of g.groups || []) { const p = gr._pos || gr.pos; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + gr.size[0]); y1 = Math.max(y1, p[1] + gr.size[1]); }
    // 子图的输入 / 输出插槽节点不在 _nodes 里，挂在子图对象的 inputNode / outputNode 上
    if (includeVirtual) for (const n of [g.inputNode, g.outputNode]) {
      if (!n) continue;
      const p = n._pos || n.pos;
      const sz = n.size || [75, 100];
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + sz[0]); y1 = Math.max(y1, p[1] + sz[1]);
    }
    return { x0, y0, x1, y1 };
  },
  /** 把当前图的节点放进视口里的 area（CSS 像素），四周留 pad；返回节点包围盒（含标题栏）在视口里的矩形。
   *  这版的方位换算是 像素 = (图坐标 + ds.offset) × ds.scale（app.canvas.convertOffsetToCanvas 同义），标题栏画在 pos 上方 30。 */
  fit(area, pad, maxScale, includeGroups, includeVirtual) {
    const T = LiteGraph.NODE_TITLE_HEIGHT || 30;
    const b = P.bbox(includeGroups, includeVirtual);
    b.y0 -= T;
    const s = Math.min((area.w - pad * 2) / (b.x1 - b.x0), (area.h - pad * 2) / (b.y1 - b.y0), maxScale);
    const r = app.canvas.canvas.getBoundingClientRect();
    const px = area.x + pad + (area.w - pad * 2 - (b.x1 - b.x0) * s) / 2;
    const py = area.y + pad + (area.h - pad * 2 - (b.y1 - b.y0) * s) / 2;
    app.canvas.ds.scale = s;
    app.canvas.ds.offset = [(px - r.left) / s - b.x0, (py - r.top) / s - b.y0];
    app.canvas.setDirty(true, true);
    return P.rectOf(b);
  },
  /** 图坐标矩形 → 视口矩形 */
  rectOf(b) {
    const r = app.canvas.canvas.getBoundingClientRect();
    const { scale: s, offset: o } = app.canvas.ds;
    return { x: r.left + (b.x0 + o[0]) * s, y: r.top + (b.y0 + o[1]) * s, w: (b.x1 - b.x0) * s, h: (b.y1 - b.y0) * s, scale: s };
  },
  /** 图坐标点 → 视口点 */
  toScreen(gx, gy) {
    const r = app.canvas.canvas.getBoundingClientRect();
    const { scale: s, offset: o } = app.canvas.ds;
    return { x: r.left + (gx + o[0]) * s, y: r.top + (gy + o[1]) * s };
  },
  nodesRect(types, margin = 14) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of P.activeGraph()._nodes) if (types.includes(n.type)) {
      x0 = Math.min(x0, n.pos[0] - margin); y0 = Math.min(y0, n.pos[1] - margin);
      x1 = Math.max(x1, n.pos[0] + n.size[0] + margin); y1 = Math.max(y1, n.pos[1] + n.size[1] + margin);
    }
    return { x0, y0, x1, y1 };
  },
  /** 每种连线类型的第一条，给出它中点在视口里的位置 */
  linkMidpoints() {
    const out = {};
    const g = P.activeGraph();
    for (const l of g.links.values()) {
      if (out[l.type]) continue;
      const a = g._nodes.find((n) => n.id === l.origin_id), b = g._nodes.find((n) => n.id === l.target_id);
      if (!a || !b) continue;
      const p1 = a.getConnectionPos(true, l.origin_slot), p2 = b.getConnectionPos(false, l.target_slot);
      out[l.type] = P.toScreen((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
    }
    return out;
  },
  /** 节点左上角（含标题栏）在视口里的位置 */
  corners(types) {
    const T = LiteGraph.NODE_TITLE_HEIGHT || 30;
    return P.activeGraph()._nodes.filter((n) => types.includes(n.type)).map((n) => ({ type: n.type, id: n.id, ...P.toScreen(n.pos[0], n.pos[1] - T), w: n.size[0] * app.canvas.ds.scale }));
  },
  typeColor(type) {
    const c = app.canvas.link_type_colors || {};
    return c[type] || { MODEL: '#b39ddd', CLIP: '#ffd500', VAE: '#ff6d6d', CONDITIONING: '#ffa931', LATENT: '#ff9cf9', IMAGE: '#64b5f6' }[type] || '#cccccc';
  },
  /** 叠标注：kind = label（文字块，可带副标题和色点）/ box（半透明框）/ pin（带数字的圆点） */
  annotate(items) {
    P.clearAnnotate();
    const root = document.createElement('div');
    root.id = '__shot_annot';
    root.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;';
    for (const it of items) {
      const el = document.createElement('div');
      const pos = `${it.x != null ? `left:${it.x}px;` : ''}${it.right != null ? `right:${it.right}px;` : ''}top:${it.y ?? 0}px;${it.center ? 'transform:translate(-50%,0);' : ''}`;
      if (it.kind === 'box') {
        el.style.cssText = `position:fixed;${pos}width:${it.w}px;height:${it.h}px;border:3px solid ${it.color};background:${it.color}24;border-radius:14px;box-sizing:border-box;`;
      } else if (it.kind === 'pin') {
        el.style.cssText = `position:fixed;${pos}width:36px;height:36px;border-radius:50%;background:${it.color};color:#141414;font-size:22px;font-weight:800;line-height:36px;text-align:center;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.6);box-sizing:border-box;`;
        el.textContent = it.text;
      } else {
        el.style.cssText = `position:fixed;${pos}max-width:${it.maxW || 460}px;font-size:${it.size || 19}px;font-weight:700;line-height:1.35;color:#fff;background:rgba(24,24,28,.96);border:2px solid ${it.color};border-radius:10px;padding:6px 13px;white-space:pre;box-shadow:0 4px 14px rgba(0,0,0,.55);box-sizing:border-box;`;
        const main = document.createElement('div');
        if (it.dot) {
          const d = document.createElement('i');
          d.style.cssText = `display:inline-block;width:14px;height:14px;border-radius:50%;background:${it.dot};border:2px solid #fff;box-sizing:border-box;vertical-align:-1px;margin-right:9px;`;
          main.appendChild(d);
        }
        main.appendChild(document.createTextNode(it.text));
        el.appendChild(main);
        if (it.sub) { const s = document.createElement('div'); s.style.cssText = 'font-size:14px;font-weight:400;line-height:1.4;margin-top:3px;color:#d6d6dd;'; s.textContent = it.sub; el.appendChild(s); }
      }
      root.appendChild(el);
    }
    document.body.appendChild(root);
  },
  clearAnnotate() { document.getElementById('__shot_annot')?.remove(); },
  nextFrame() { return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); },

  // ---- 工作流摆位 ----
  /** 官方模板 → 把子图解开成普通节点，删便签，保存节点挪到最右、分辨率选择器挪到左下。得到课里的 L1（19 节点）。 */
  async unpackTemplate(json) {
    await app.loadGraphData(json, true, true, null, { showMissingNodesDialog: false, showMissingModelsDialog: false });
    await P.wait(1200);
    const sg = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    if (!sg) throw new Error('模板里没有子图节点');
    app.graph.unpackSubgraph(sg);
    await P.wait(900);
    const note = app.graph._nodes.find((n) => n.type === 'MarkdownNote');
    if (note) app.graph.remove(note);
    const save = app.graph._nodes.find((n) => n.type === 'SaveImage');
    if (save) { save.pos[0] = 1450; save.pos[1] = 100; save.size[1] = 430; }
    const res = app.graph._nodes.find((n) => n.type === 'ResolutionSelector');
    if (res) { res.pos[0] = -890; res.pos[1] = 965; }
    app.canvas.setDirty(true, true);
    await P.wait(400);
    return app.graph._nodes.length;
  },
  /** 双击进入子图看到的就是这个视图 */
  async enterSubgraph(tidy) {
    const n = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    app.canvas.openSubgraph(n.subgraph);
    await P.wait(1000);
    if (tidy) {
      // 输入 / 输出插槽节点默认离节点很远，截图时挑到节点两侧；只改画面里的位置
      const g = P.activeGraph();
      const real = P.bbox(false, false);
      if (g.inputNode) { g.inputNode.pos[0] = real.x0 - 330; g.inputNode.pos[1] = real.y0 + 60; }
      if (g.outputNode) { g.outputNode.pos[0] = real.x1 + 220; g.outputNode.pos[1] = real.y0 + 60; }
      app.canvas.setDirty(true, true);
      await P.wait(300);
    }
    return app.extensionManager.workflow.activeSubgraph?.name;
  },
  /** 三个切换节点各接到哪：{ id, target, slot, from[] } */
  switches() {
    return P.byType('ComfySwitchNode').map((n) => {
      const g = P.activeGraph();
      const out = (n.outputs[0].links || []).map((id) => g.links.get(id)).find(Boolean);
      const t = out ? g._nodes.find((x) => x.id === out.target_id) : null;
      const ins = n.inputs.map((i) => i.link).filter((v) => v != null).map((id) => g._nodes.find((x) => x.id === g.links.get(id).origin_id)?.type);
      return { id: n.id, target: t?.type, slot: out && t ? t.inputs[out.target_slot]?.name : null, from: [...new Set(ins)] };
    });
  },
  setPos(types, x, y) {
    for (const n of app.graph._nodes) if (types.includes(n.type)) { n.pos[0] = x; n.pos[1] = y; }
    app.canvas.setDirty(true, true);
  },
  setSize(type, w, h) {
    for (const n of app.graph._nodes) if (n.type === type) n.setSize([w, h]);
    app.canvas.setDirty(true, true);
  },

  // ---- 子图 / 发布 ----
  /** 官方模板里那个子图改名为 name（内层就是 L1 的 17 个节点，对外暴露的控件也和课里要求的一致），删掉模板自带的便签。
   *  不用 convertToSubgraph 现场收：它默认只提升 text / seed，再往里提升控件要用的内部接口各版本不一，截个图不值得冒这个险。 */
  async useSubgraph(name) {
    const sgNode = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    if (!sgNode) throw new Error('画布上没有子图节点');
    sgNode.title = name;
    if (sgNode.subgraph) sgNode.subgraph.name = name;
    const note = app.graph._nodes.find((n) => n.type === 'MarkdownNote');
    if (note) app.graph.remove(note);
    app.canvas.setDirty(true, true);
    await P.wait(400);
    return { inputs: sgNode.inputs.map((i) => i.name), widgets: sgNode.widgets.map((w) => w.name), pos: [...sgNode.pos], size: [...sgNode.size] };
  },
  addNote(text, x, y, w, h) {
    const note = LiteGraph.createNode('MarkdownNote');
    note.title = 'Markdown 便签';
    app.graph.add(note);
    note.widgets[0].value = text;
    note.pos[0] = x; note.pos[1] = y;
    note.setSize([w, h]);
    app.canvas.setDirty(true, true);
    return note.id;
  },
  /** 工具箱的“发布子图”→ 对话框 → 确认 */
  async publish(name) {
    const n = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    app.canvas.selectNodes([n]);
    await P.wait(800);
    const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.title) === '发布子图');
    if (!b) throw new Error('工具箱上没有“发布子图”按钮（前端 < 1.27.7？）');
    b.click();
    await P.wait(900);
    const input = [...document.querySelectorAll('[role=dialog] input, .p-dialog input, .comfy-modal input')].find((i) => i.type === 'text');
    if (!input) throw new Error('没弹出“保存子工作流到节点库”对话框');
    input.value = name;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await P.wait(300);
    const ok = [...document.querySelectorAll('[role=dialog] button, .p-dialog button, .comfy-modal button')].find((b) => b.innerText.trim() === '确认');
    ok.click();
    await P.wait(1500);
    // 同名蓝图已存在时会再问一次是否覆盖：把剩下的确认类按钮点掉；还关不掉的就报错，免得截到一层遮罩
    for (let i = 0; i < 3; i++) {
      const dialogs = [...document.querySelectorAll('[role=dialog], .p-dialog, .comfy-modal')].filter((d) => d.getBoundingClientRect().width > 0);
      if (!dialogs.length) break;
      const btn = dialogs.flatMap((d) => [...d.querySelectorAll('button')]).find((b) => /^(确认|确定|覆盖|是|OK|Yes|Overwrite|Replace|覆盖保存)$/i.test(b.innerText.trim()));
      if (!btn) throw new Error(`发布后有个对话框没处理：${dialogs.map((d) => d.innerText.trim().slice(0, 120)).join(' / ')}`);
      btn.click();
      await P.wait(1000);
    }
    P.deselect();
    return true;
  },
  /** 打开左侧节点库面板，展开标题匹配的文件夹；返回面板矩形和面板文字。
   *  “我的蓝图”这类文件夹行是“文字 + 折叠箭头”，按文本节点找最稳 */
  async openLibrary(expand, mustContain) {
    const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || '') === '节点库（n）');
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let open = false;
    for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.nodeValue.trim() === '子图蓝图') { open = true; break; }
    if (!open) b?.click();
    await P.wait(1500);
    const owner = (text, scope = document.body) => {
      const tw = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.nodeValue.trim() === text) return n.parentElement;
      return null;
    };
    let panel = owner('子图蓝图');
    // 面板很高（占满一侧），“子图蓝图”那一小节只有几十像素高，所以要求高度也够
    while (panel && (panel.getBoundingClientRect().width < 300 || panel.getBoundingClientRect().height < 400)) panel = panel.parentElement;
    if (!panel) throw new Error('节点库面板里没找到“子图蓝图”这一节');
    const names = [].concat(expand || []);
    // 要找的名字只认面板里面的（画布上的子图节点也叫 Anima T2T，不能算）
    const hit = () => !!owner(mustContain || '', panel)?.getBoundingClientRect().width;
    for (const [i, name] of [].concat(expand || []).entries()) {
      // 点一次是展开、再点是折叠：下一层已经看得见就别点
      const deeperVisible = names.slice(i + 1).concat(mustContain || []).some((n) => owner(n, panel)?.getBoundingClientRect().width);
      if (deeperVisible) continue;
      let row = owner(name, panel);
      while (row && row.getBoundingClientRect().width < 60) row = row.parentElement;
      row?.click();
      await P.wait(800);
    }
    const r = panel.getBoundingClientRect();
    // 内容比面板短时，按最后一行文字裁
    let bottom = r.top;
    for (const el of panel.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.width > 0 && b.height > 0 && b.height < 60 && el.children.length === 0) bottom = Math.max(bottom, b.bottom); }
    return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, bottom - r.top + 28), text: panel.innerText.slice(0, 900), hit: hit() };
  },

  // ---- 出图 ----
  setWidgets(title, values) {
    const n = app.graph._nodes.find((n) => n.title === title);
    if (!n) throw new Error(`没有标题为 ${title} 的节点`);
    for (const [k, v] of Object.entries(values)) { const w = n.widgets.find((w) => w.name === k); if (!w) throw new Error(`${title} 上没有控件 ${k}`); w.value = v; }
    return true;
  },
  async queue() {
    // 和点“运行”提交的内容一样：graphToPrompt() 已经把保存前缀里的 %变量% 解析成了实际值。
    // 不走 app.queuePrompt / api.queuePrompt：前者有一串静默返回的前置条件，后者把服务端的报错揉成一句笼统的话。
    const { output, workflow } = await app.graphToPrompt();
    const body = { client_id: app.api.clientId ?? '', prompt: output, extra_data: { extra_pnginfo: { workflow } } };
    const res = await app.api.fetchApi('/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const text = await res.text();
    if (!res.ok) throw new Error(`POST /prompt → HTTP ${res.status}：${text.slice(0, 400)}`);
    const r = JSON.parse(text);
    if (!r.prompt_id) throw new Error(`POST /prompt 没返回 prompt_id：${text.slice(0, 300)}`);
    return { prompt_id: r.prompt_id };
  },

  // ---- 读界面元素的位置（Nodes 2.0 的节点是 DOM：[data-node-id]、[data-widget-name]、data-testid）----
  /** DOMRect 经 JSON 序列化会变成空对象，一律拷成普通对象 */
  rect(el) { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; },
  /** 选择器或元素 → 矩形（没命中返回 null） */
  domRect(sel) { return P.rect(typeof sel === 'string' ? document.querySelector(sel) : sel); },
  /** 选择器或元素 → 中心点 */
  center(sel) { const r = P.domRect(sel); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; },
  nodeEl(id) { return document.querySelector(`[data-node-id="${id}"]`); },
  nodeRect(id) { return P.rect(P.nodeEl(id)); },
  titleRect(id) { return P.rect(P.nodeEl(id)?.querySelector('[data-testid="node-title"]')); },
  /** 节点上某个控件的矩形 */
  widgetRect(id, name) { return P.rect(P.nodeEl(id)?.querySelector(`[data-widget-name="${name}"]`)); },
  /** 端口圆点：key 形如 "10-out-0"（节点 id、输出口 / 输入口、第几个） */
  slotRect(id, key) { return P.rect(P.nodeEl(id)?.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`) || document.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`)); },
  /** 端口圆点在画布上的实际颜色（这版前端 app.canvas.link_type_colors 是空的，类型色在圆点自己的 background-color 上） */
  slotColor(key) { const el = document.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`); return el ? getComputedStyle(el).backgroundColor : null; },
  /** 按文字或 aria-label 找按钮 / 菜单项（正则） */
  byText(re, scope = document, sel = 'button, [role=menuitem], [role=option], label, a, span') {
    return [...scope.querySelectorAll(sel)].find((e) => re.test((e.innerText || '').trim()) || re.test(e.getAttribute('aria-label') || '')) || null;
  },
  /** 当前页面上可见的弹层：对话框 / 菜单 / 下拉，每条带 via（哪个选择器命中）、矩形、文字摘要 */
  overlays() {
    const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const sel = ['[role=dialog]', '.p-dialog', '.p-dialog-mask', '.comfy-modal', '.litecontextmenu', '.p-contextmenu', '[role=menu]', '[data-reka-popper-content-wrapper]', '[data-radix-popper-content-wrapper]', '[role=listbox]'];
    const out = [];
    for (const s of sel) for (const el of document.querySelectorAll(s)) {
      if (!vis(el) || out.find((o) => o.el === el)) continue;
      out.push({ el, via: s, tag: el.tagName, testid: el.getAttribute('data-testid') || '', text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 160), rect: P.rect(el) });
    }
    for (const o of out) delete o.el;
    return out;
  },
  /** 等一个文字 / via / testid 匹配正则（传源码串）的弹层出现；超时返回 null。出现后再等两帧，让动画走完 */
  async waitOverlay(source, timeoutMs = 4000, flags = '') {
    const re = new RegExp(source, flags);
    const t0 = Date.now();
    let hit = null;
    while (Date.now() - t0 < timeoutMs) {
      hit = P.overlays().find((o) => re.test(`${o.via} ${o.testid} ${o.text}`)) || null;
      if (hit) break;
      await P.wait(100);
    }
    if (hit) { await P.nextFrame(); await P.wait(200); }
    return hit;
  },
  /** 新版搜索框（NodeSearchBoxImpl V2）是一个 [role=dialog] */
  searchBox() {
    const ds = [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getBoundingClientRect().height > 100);
    const d = ds.find((d) => /搜索|search/i.test(d.innerText)) || null;
    if (!d) return null;
    const inp = d.querySelector('input');
    const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => ({ text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), rect: P.rect(e) }));
    return { rect: P.rect(d), text: d.innerText.trim().replace(/\s+/g, ' ').slice(0, 200), inputValue: inp?.value ?? null, placeholder: inp?.placeholder ?? null, input: P.rect(inp), inputFocused: !!inp && document.activeElement === inp, rows };
  },
  /** 视口摆位：让图坐标 anchorGraph 落在视口点 anchorScreen 上（scale 固定）。像素 = (图坐标 + ds.offset) × ds.scale */
  place(scale, anchorGraph, anchorScreen) {
    const r = app.canvas.canvas.getBoundingClientRect();
    app.canvas.ds.scale = scale;
    app.canvas.ds.offset = [(anchorScreen[0] - r.left) / scale - anchorGraph[0], (anchorScreen[1] - r.top) / scale - anchorGraph[1]];
    app.canvas.setDirty(true, true);
    return true;
  },
  /** 页面刚打开时自带的那个 Unsaved Workflow 标签页是开着的；返回顶栏标签页的名字列表 */
  /** 顶栏上看得见的标签页（前端还会在后台预载用户上次打开的工作流，它不算） */
  tabs() { return [...document.querySelectorAll('[data-testid="workflow-tab"]')].map((e) => (e.innerText || '').trim()); },
  /** 顶栏上名字以 name 开头的标签页（01-02：L0、L1、模板的 image_anima_base_v1） */
  tabRect(name) { return P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => (b.innerText || '').trim().startsWith(name))); },
  /** 侧栏「工作流」面板列表里的那一行（aria-label 是文件名，不带 .json） */
  workflowRow(name) { return P.rect(document.querySelector(`[data-testid=workflows-sidebar] li[role=treeitem][aria-label="${name}"]`)); },
  /** 收拾成「页面刚打开」的样子：只剩一张空白的 Unsaved Workflow。前端在 vueAppReady 之后才把上次开着的工作流恢复成标签页
   *  （用户上次打开的那张会成为当前标签页，上一张图留下的临时标签页也会回来），所以先等标签页集合稳定；当前标签页上有节点就点「+」
   *  新建一张空白的，再把其余的关掉。返回剩下的标签页数和当前图里的节点数 */
  async ensureBlankTab() {
    const ws = app.extensionManager.workflow;
    const tabs = () => ws.workflows.filter((w) => !String(w.path || w.name || '').startsWith('subgraphs/'));
    // 等顶栏的标签页出现并且连续两次一致（默认那张 Unsaved Workflow 也要等它挂上）
    let last = null;
    for (let i = 0; i < 50; i++) {
      const t = JSON.stringify(P.tabs());
      if (t !== '[]' && t === last) break;
      last = t;
      await P.wait(200);
    }
    if (!P.tabs().length) throw new Error('页面打开 10 秒后顶栏还没有标签页');
    if (app.graph._nodes.length > 0) {
      const plus = [...document.querySelectorAll('button')].find((b) => /空白工作流|blank/i.test((b.getAttribute('aria-label') || '') + b.title));
      if (!plus) throw new Error('顶栏没找到「创建空白工作流」按钮');
      plus.click();
      await P.wait(900);
    }
    for (let round = 0; round < 4; round++) {
      for (const w of [...tabs()]) {
        if (w !== ws.activeWorkflow) await ws.closeWorkflow(w, { warnIfUnsaved: false });
      }
      await P.wait(500);
      if (P.tabs().length === 1) break;
    }
    await P.wait(300);
    return { tabs: P.tabs(), background: tabs().filter((w) => w !== ws.activeWorkflow).map((w) => w.path || w.name), nodes: app.graph._nodes.length };
  },
};

/** 把 P 注入页面：简写方法 toString() 自带名字，拼成 `key: function name(...) {}`；箭头函数原样 */
const fnSource = (f) => f.toString().replace(/^(async\s+)?([A-Za-z_$][\w$]*)\s*\(/, (_, a, n) => `${a || ''}function ${n}(`);
const pageSource = () => `{ ${Object.entries(P).map(([k, f]) => `${k}: ${fnSource(f)}`).join(',\n')} }`;

// ---------- Node 侧小工具 ----------
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
async function fetchTemplate(name = 'image_anima_base_v1.json') {
  const r = await fetch(`${COMFY}/templates/${name}`);
  if (!r.ok) die(`取不到官方模板 ${name}：HTTP ${r.status}`);
  return r.json();
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** 视口矩形外扩 margin，夹在 [min, 视口] 内；min 用来避开左侧栏（x: 56）和顶栏 / Run 栏（y: 90） */
function padRect(rect, margin, vw, vh, min = { x: 0, y: 0 }) {
  const x = clamp(rect.x - margin, min.x, vw), y = clamp(rect.y - margin, min.y, vh);
  return { x, y, width: clamp(rect.x + rect.w + margin, 0, vw) - x, height: clamp(rect.y + rect.h + margin, 0, vh) - y };
}

// ---------- 近景：裁剪与标注（01-01 的步骤图） ----------
/** 几个矩形的并集 */
/** rects 结果里若是 { row, ctrl } 这种成对的，摊平 */
const flatten = (r) => Object.values(r).flatMap((v) => (v && v.row ? [v.row, v.ctrl] : [v]));
function union(...rects) {
  const rs = rects.filter(Boolean);
  if (!rs.length) return null;
  const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/** 以 rect 为中心裁一块至少 minW×minH 的近景，四周外扩 pad，夹在视口内 */
function cropAround(rect, { pad = 120, minW = 900, minH = 600 } = {}, [vw, vh]) {
  if (!rect) return { x: 0, y: 0, width: vw, height: vh };
  const w = Math.max(rect.w + pad * 2, minW), h = Math.max(rect.h + pad * 2, minH);
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  const x = clamp(cx - w / 2, 0, Math.max(0, vw - w)), y = clamp(cy - h / 2, 0, Math.max(0, vh - h));
  return { x: Math.round(x), y: Math.round(y), width: Math.round(Math.min(w, vw - x)), height: Math.round(Math.min(h, vh - y)) };
}
/** 编号圆点，压在 (x, y) 上 */
const pin = (x, y, text, color = C.blue) => ({ kind: 'pin', x: x - 18, y: y - 18, text, color });
/** 编号圆点贴在矩形旁边：left / right 放在那一侧的外面，不盖住控件上的字；center 压在中心 */
function pinBeside(r, text, color = C.blue, side = 'left') {
  if (!r) throw new Error(`标注 ${text}：没找到要标的元素`);
  const cy = r.y + r.h / 2;
  if (side === 'left') return pin(r.x - 32, cy, text, color);
  if (side === 'right') return pin(r.x + r.w + 32, cy, text, color);
  return pin(r.x + r.w / 2, cy, text, color);
}
/** 中文标注块：主句 + 可选副标题 */
const label = (x, y, text, color = C.blue, sub) => ({ kind: 'label', x, y, text, color, sub });

// ---------- 服务端状态：开跑前 / 跑完后比对（设置、workflows/、subgraphs/） ----------
async function snapshotServer() {
  const get = async (p) => (await fetch(`${COMFY}${p}`)).json();
  const [settings, workflows, subgraphs] = await Promise.all([get('/api/userdata/comfy.settings.json'), get('/api/userdata?dir=workflows&recurse=true&split=false'), get('/api/userdata?dir=subgraphs&recurse=true&split=false')]);
  return { settings, workflows, subgraphs };
}
/** 关掉页面上所有工作流标签页（不问未保存），导航前做：带未保存改动的标签页会让 Page.navigate 被 beforeunload 挡住，之后的求值永远不返回。
 *  点过「查看详情」、拖过 PNG、挪过视图的标签页都算已修改（视图变化也计入 changeTracker）。workflows 里混着子图定义，那些不能关 */
async function closeWorkflowTabs(page) {
  return page.evaluate(`(() => { if (typeof app === 'undefined') return 0; const ws = app.extensionManager.workflow; let n = 0; for (const w of [...ws.workflows]) if (!String(w.path || w.name || '').startsWith('subgraphs/')) { ws.closeWorkflow(w, { warnIfUnsaved: false }); n++; } return n; })()`, { retries: 1, timeoutMs: 8000 }).catch(() => null);
}
/** 页面卡住时换一个标签页：关掉旧 target（浏览器级 Target.closeTarget，带未保存改动的也关得掉），开一个新的，把 page 的连接换过去。
 *  两种卡法都用它：beforeunload 挡住导航（comfyui skill §6 第 21 条），或网络卡死让 load 事件一直不来 */
async function reattachPage(page, url, [vw, vh]) {
  const port = new URL(page.wsUrl).port;
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const old = list.find((t) => t.webSocketDebuggerUrl === page.wsUrl);
  const fresh = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  try { page.ws.close(); } catch { /* 已经断了 */ }
  page.wsUrl = fresh.webSocketDebuggerUrl;
  await page.connect();
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  if (old) {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((res) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', res, { once: true }); });
    ws.send(JSON.stringify({ id: 1, method: 'Target.closeTarget', params: { targetId: old.id } }));
    await sleep(800);
    ws.close();
  }
  await page.viewport(vw, vh);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(url);
  if (!(await loaded)) throw new Error('换了一个标签页还是载入不了页面');
}
/** 01-01 的步骤图每张开头都来一遍：重新打开页面、注入辅助函数。先等 load 事件再求值：导航刚开始时求值会落在旧页面上，
 *  或者在执行上下文切换时没有返回（探测里那次卡死多半是这个）。load 事件 30 秒不来就换一个标签页重来 */
async function fresh(page, [vw, vh]) {
  await page.viewport(vw, vh);
  // 上一张留下的工作流标签页先关掉（不问未保存）：带未保存改动的标签页会让 Page.navigate 被 beforeunload 挡住，之后的求值永远不返回。
  //  点过「查看详情」、拖过节点的标签页都算已修改（视图变化也计入 changeTracker）；workflows 里混着子图定义，那些不能关
  await closeWorkflowTabs(page);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(`${COMFY}/`);
  if (!(await loaded)) {
    console.log('\n  （页面 30 秒没有载入，换一个标签页重来）');
    await reattachPage(page, `${COMFY}/`, [vw, vh]);
  }
  await page.evaluate(`(${fnSource(P.waitApp)})()`, { retries: 3, timeoutMs: 20000 });
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; window.__shotDebug = ${DEBUG_LEVEL}; return true; })()`);
  const st = await page.call('ensureBlankTab');
  if (st.tabs.length !== 1 || st.nodes !== 0) throw new Error('页面收拾完不是「一张空白标签页」：' + JSON.stringify(st));
  await hideOverlays(page);
  await closeAgentPanel(page);
}
/** 0.47.2 起全新配置目录的前两次访问会自动打开右上角「Comfy Agent」面板（开着时属性面板被挤窄、画布只剩 503 px，comfyui 技能 §6 第 43 条）：
 *  照做过前几课的学习者点它右上角的「关闭」（只写这个临时配置目录的 localStorage，不写服务端设置）。没开着就什么都不做；面板是延迟挂载的，等 3 秒 */
async function closeAgentPanel(page) {
  for (let i = 0; i < 12; i++) {
    const open = await page.evaluate(`localStorage.getItem('Comfy.AgentPanel.open') === 'true'`);
    if (!open) { await sleep(250); continue; }
    const b = await page.evaluate(`(() => { const b = [...document.querySelectorAll('button[aria-label=关闭]')].find((x) => { const r = x.getBoundingClientRect(); return r.x > 1400 && r.y < 100 && r.width > 0; }); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!b) { await sleep(250); continue; }
    await page.click(b.x, b.y); await sleep(800);
    if ((await page.evaluate(`localStorage.getItem('Comfy.AgentPanel.open')`)) === 'true') throw new Error('点了「关闭」之后 Comfy Agent 面板还开着');
    console.log('\n  （右上角自动打开的 Comfy Agent 面板已关）');
    return true;
  }
  return false;
}
/** 藏浮层，直到任务队列浮层真的不见了。它是延迟挂载的（开跑后一两秒才出现），开头那一次不一定扑得到，
 *  而它正好盖在画布中间偏右，不清掉的话双击、拖线松手都落在它上面 */
async function hideOverlays(page, waitMs = 3500, keepToasts = false) {
  const t0 = Date.now();
  let found = false;
  while (Date.now() - t0 < waitMs) {
    const r = await page.call('cleanUi', keepToasts);
    if (r.found) { found = true; if (!r.queueOpen) break; }
    await sleep(250);
  }
  if (!found) console.log('\n  （任务队列浮层没出现，或没找到「清除已执行」按钮）');
}
/** 弹层那几张（不载入工作流）截图前的收拾：藏浮层、收起右侧面板、取消选中 */
async function tidy(page, { panel = false } = {}) {
  await hideOverlays(page);
  await page.call('rightPanel', panel);
  await page.call('deselect');
  await page.call('nextFrame');
}
/** 摆一张静态画面：载入工作流（开新标签页、关掉旧的）、藏浮层、收起右侧面板、取消选中 */
async function stage(page, wf, name, { panel = false } = {}) {
  const loaded = await page.call('load', wf, name);
  await hideOverlays(page);
  await page.call('rightPanel', panel);
  await page.call('deselect');
  // 焦点从控件上拿开：载入带着「显示高级输入」的节点时，前端会把焦点落在「倍数」的数字框上，带出焦点圈和光标
  await page.evaluate(`(() => { const a = document.activeElement; if (a && a !== document.body && a !== document.documentElement && typeof a.blur === 'function') a.blur(); return true; })()`);
  await page.call('nextFrame');
  return loaded;
}

// ---------- 01-01 步骤图的通用取景 ----------
const VP = [1600, 1000], VP_WIDE = [2100, 1000];
/** 图坐标 (0, 10)（L0 布局最上面的节点）落在视口的这里；scale 1，节点上的字和实际大小一致 */
const ANCHOR = [[0, 10], [150, 120]];
const CANVAS_MIN = { x: 56, y: 44 }; // 整幅画布从左侧栏右缘、标签栏下缘开始截
/** 在页面里用 P 的辅助函数读一组矩形：`{ ks: P.nodeRect(31), dot: P.slotRect(10, '10-out-0') }` */
const rects = (page, expr) => page.evaluate(`(() => { const P = window.__shot; return ${expr}; })()`);
/** 近景：摆好画面，按 rectExpr 收集矩形，并集外扩 pad、不小于 minW×minH */
async function closeUp(page, wf, name, rectExpr, { pad = 100, minW = 900, minH = 600, vw = VP, panel = false, scale = 1, anchor = ANCHOR } = {}) {
  await stage(page, wf, name, { panel });
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const r = await rects(page, rectExpr);
  return { r, clip: cropAround(union(...flatten(r)), { pad, minW, minH }, vw) };
}
/** 整幅画布的裁剪框：从左侧栏右缘 / 标签栏下缘起，到画布右缘；高度至少 900 */
const canvasClip = (all) => {
  const x = CANVAS_MIN.x, y = Math.max(CANVAS_MIN.y, all.y - 120);
  const y1 = Math.min(VP_WIDE[1], Math.max(all.y + all.h + 120, y + 900));
  return { x, y, width: VP_WIDE[0] - x, height: y1 - y };
};
/** 整幅画布：视口 2100×1000，9 节点布局 scale 1 放得下；从左侧栏右缘 / 标签栏下缘起截到画布右缘，高度至少 900，顶上 Run 栏完整入镜 */
async function canvasView(page, wf, name, rectExpr, scale = 1, anchor = ANCHOR) {
  await stage(page, wf, name);
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const r = await rects(page, rectExpr);
  return { r, clip: canvasClip(union(...flatten(r))) };
}
const shot = (page, clip, id, annotations = []) => page.call('annotate', annotations).then(() => page.call('nextFrame')).then(() => page.capture(clip, id));
/** 截图前的收束：在空白画布上点一下（焦点离开刚才点过的按钮，否则它的悬停 / 焦点提示会回来；节点也取消选中，四角手柄消失），
 *  鼠标停在那里，等弹层（含悬停提示）都没了 */
async function settle(page, x = 700, y = 820) {
  await page.click(x, y);
  await page.call('deselect');
  await page.parkMouse(x, y);
  for (let i = 0; i < 10 && (await page.call('overlays')).length; i++) { await page.parkMouse(x + 30, y); await sleep(200); }
  await page.call('nextFrame');
  return page.call('overlays');
}
/** 标注：编号贴在控件行 / 按钮的左边或右边，不盖住字；小按钮上方 */
/** 控件行的标注：框住行里的控件，编号贴在行的左边（不盖住界面上的字） */
const rowPin = ({ row, ctrl }, text, color = C.blue) => [{ kind: 'box', x: ctrl.x - 2, y: ctrl.y - 2, w: ctrl.w + 4, h: ctrl.h + 4, color }, pinBeside(row, text, color, 'left')];
const dotPin = (r, text, color = C.blue, side = 'right') => pinBeside(r, text, color, side);
/** 上下挨得很近的几个端口圆点（宽度 / 高度、为假时 / 为真时）：编号放在同一侧，上下错开 dy，不互相压 */
const pinNear = (r, dy, text, color, side = 'right') => pin(side === 'right' ? r.x + r.w + 26 : r.x - 26, r.y + r.h / 2 + dy, text, color);
/** 页面里读几个圆点的实际颜色：`P.slotColor('40-out-0')` 这种表达式的简写 */
const slotColors = async (page, keys) => { const out = {}; for (const k of keys) out[k] = await page.call('slotColor', k); return out; };
const abovePin = (r, text, color = C.blue) => pin(r.x + r.w / 2, r.y - 20, text, color);
/** 搜索框这类输入框的编号：贴在输入框左边外侧，不盖住框里的放大镜和占位文字 */
const inputPin = (r, text = '①') => pin(r.x - 24, r.y + r.h / 2, text);

// ---------- 01-01 步骤图：页面里读矩形的表达式 ----------
const valCtrl = (id) => `P.domRect('[data-node-id="${id}"] [data-widget-name="seed"] button[data-testid=value-control]')`;
const N = (id) => `P.nodeRect(${id})`;
/** 控件行：row 是整行，ctrl 是行里的输入框 / 下拉按钮（框它） */
const W = (id, name) => `(() => { const el = P.nodeEl(${id})?.querySelector('[data-widget-name="${name}"]'); return { row: P.rect(el), ctrl: P.rect(el?.querySelector('input, textarea, button[role=combobox]')) }; })()`;
const S = (key) => `P.slotRect(${key.split('-')[0]}, '${key}')`;
/** 9 个节点都在、连线可增减的 L0（解码与保存段起用）。prompts：PROMPTS.positive / negative；ks：K采样器的值；prefix：保存图像的文件名前缀 */
function l0All({ prompts = { 20: [''], 21: [''] }, ks = KS_FINAL, prefix = 'ComfyUI', ...rest } = {}) {
  return l0Stage(L0_UP_TO.all, { ...rest, values: { 10: [UNET_BASE, 'default'], 20: prompts[20], 21: prompts[21], 30: [1024, 1024, 1], 31: ks, 33: [prefix] } });
}
/** 几种数据类型在画布上的实际颜色（和 l0-pipeline 图例同一个来源） */
async function typeColors(page, types) { const out = {}; for (const t of types) out[t] = await page.call('typeColor', t); return out; }
/** 两个端口之间的连线：编号 ① 在输出圆点外、② 在输入圆点外，裁剪框是两个节点的并集 */
/** 两个端口之间的连线：编号 ① 在输出圆点外、② 在输入圆点外，用画布上这种类型的实际颜色；裁剪框是两个节点的并集 */
async function linkShot(page, id, outKey, inKey, type, wf, opts = {}) {
  const { r, clip } = await closeUp(page, wf, 'Unsaved Workflow', `{ a: ${N(outKey.split('-')[0])}, b: ${N(inKey.split('-')[0])}, out: ${S(outKey)}, inn: ${S(inKey)} }`, { pad: 90, ...opts });
  const color = await page.call('slotColor', outKey) || await page.call('typeColor', type);
  // 两个圆点左右挨得很近（节点之间只隔几十像素，01-02 的两列是这样）：编号斜着错开，① 在输出圆点右上、② 在输入圆点左下，都落在两个节点之间的缝里
  const pins = r.inn.x - (r.out.x + r.out.w) < 160
    ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)]
    : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return shot(page, clip, id, pins);
}
/** 1600 宽的视口放不下右半边时，把摆位锚点挪到右边的节点上（左边的节点出不了镜没关系，裁剪框只围住要看的） */
const ANCHOR_KS = [[880, 10], [300, 120]]; // K采样器 的左上角在 (300, 120)
const ANCHOR_DEC = [[1260, 10], [160, 120]]; // VAE解码 的左上角在 (160, 120)
const ANCHOR_SAVE = [[1540, 10], [300, 120]]; // 保存图像 的左上角在 (300, 120)
/** 把一段 HTML 排成一页再整页截掉（拼对照图、目录树这类） */
async function compose(page, html, width) {
  await closeWorkflowTabs(page);
  await page.send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  await page.evaluate(`(() => { document.open(); document.write(${JSON.stringify(html)}); document.close(); return true; })()`);
  await sleep(800);
  const h = await page.evaluate(`document.getElementById('root').getBoundingClientRect().height`);
  await page.viewport(width, Math.ceil(h));
  await sleep(600);
  return page.capture();
}
const COMPOSE_CSS = `margin:0;background:#141414;color:#fff;font-family:'Microsoft YaHei','PingFang SC',system-ui,sans-serif;`;
const block = (title, png, cssWidth) => `<section><h2 style="font-size:28px;margin:0 0 14px 4px;font-weight:700;">${title}</h2><img src="data:image/png;base64,${png.toString('base64')}" style="display:block;${cssWidth ? `width:${cssWidth}px;` : 'width:100%;'}height:auto;border-radius:10px;border:1px solid #333;"></section>`;
/** PNG 的像素尺寸（文件头第 16–23 字节）：拼图时想让几张图保持同一缩放就用得上 */
const pngSize = (buf) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });
const C = { blue: '#6ea8fe', green: '#7ee2a8', amber: '#ffc46b', pink: '#ff9cf9' };

/** 拼图（compose）会把页面导航到 about:blank；下一张图开始前确认还在 ComfyUI 里，不在就重新打开并注入 */
async function ensureApp(page) {
  const ok = await page.evaluate(`location.href.startsWith(${JSON.stringify(COMFY + '/')}) && typeof app !== 'undefined' && typeof window.__shot !== 'undefined'`);
  if (ok) return;
  await closeWorkflowTabs(page);
  await page.send('Page.navigate', { url: `${COMFY}/` });
  await page.evaluate(`(${fnSource(P.waitApp)})()`);
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
}

/** L0 的 9 节点；compact = 为了截图摆成四列（加载器 / 提示词 / 采样 / 解码保存），列间留出放标签的空隙 */
const L0_POS = { 10: [0, 10], 11: [0, 170], 12: [0, 380], 30: [0, 510], 20: [400, 10], 21: [400, 250], 31: [880, 60], 32: [1260, 110], 33: [1540, 60] };
const L0 = (compact) => {
  const wf = readJson('public/workflows/L0-minimal.json');
  if (compact) for (const n of wf.nodes) if (L0_POS[n.id]) n.pos = L0_POS[n.id];
  return wf;
};

/** 课文第 33 / 34 / 43 步里要粘贴的全文（和 01-01 的代码块一字不差，含换行） */
/** 两段都写成一行：换行会被分词器当成一个词，出图就和页尾的对照图不一样了（2026-11-28 实测） */
const L0_PROMPT_A = 'masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field';
const L0_PROMPT_B = 'An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom. She wears a white sailor dress with a red ribbon, and petals drift around her in the wind. Warm afternoon sunlight falls on her face, and the background is soft and out of focus.';
const L0_NEGATIVE = 'worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia';
/** K采样器 各阶段的值：刚加上时是节点默认值（种子随机）；第 23–25 步只动种子；第 26 步起是课里的值 */
const KS_ADDED = [123456789, 'randomize', 20, 8, 'euler', 'normal', 1];
const KS_SEED42 = [42, 'randomize', 20, 8, 'euler', 'normal', 1];
const KS_FINAL = [42, 'fixed', 30, 4, 'euler', 'simple', 1];
/** UNet加载器 刚加上时下拉框里是列表的第一个（按字母序），第 8 步才选成 anima-base-v1.0 */
const UNET_FIRST = 'anima-aesthetic-v1.1.safetensors';
const UNET_BASE = 'anima-base-v1.0.safetensors';
/** 一张图在某一步的样子：按节点取子集（keep），两端节点都在的连线留下，dropLinks 里的再去掉；各节点的 inputs / outputs 跟着对齐。
 *  values：节点 id → widgets_values；sizes：节点 id → [w, h]；titles：节点 id → 标题 */
function pick(wf, keep, { values = {}, sizes = {}, titles = {}, dropLinks = [] } = {}) {
  const w = structuredClone(wf);
  const keepSet = new Set(keep);
  const drop = new Set(dropLinks);
  w.nodes = w.nodes.filter((n) => keepSet.has(n.id));
  w.links = w.links.filter((l) => keepSet.has(l[1]) && keepSet.has(l[3]) && !drop.has(l[0]));
  const linkIds = new Set(w.links.map((l) => l[0]));
  for (const n of w.nodes) {
    for (const o of n.outputs || []) if (o.links) o.links = o.links.filter((id) => linkIds.has(id));
    for (const i of n.inputs || []) if (i.link != null && !linkIds.has(i.link)) i.link = null;
    if (values[n.id]) { n.widgets_values = values[n.id]; delete n.widgets_values_named; }
    if (sizes[n.id]) n.size = sizes[n.id];
    if (titles[n.id]) n.title = titles[n.id];
  }
  w.last_node_id = Math.max(...w.nodes.map((n) => n.id));
  w.last_link_id = w.links.length ? Math.max(...w.links.map((l) => l[0])) : 0;
  return w;
}
/** 01-01 的 L0 在某一步的样子（L0_POS 布局）：pick 的特例 */
function l0Stage(nodes, opts = {}) {
  return pick(L0(true), nodes, opts);
}
/** 第 N 步时画布上已有的节点（按加进来的顺序） */
const L0_UP_TO = { loaders: [10, 11, 12], positive: [10, 11, 12, 20], negative: [10, 11, 12, 20, 21], latent: [10, 11, 12, 20, 21, 30], ks: [10, 11, 12, 20, 21, 30, 31], dec: [10, 11, 12, 20, 21, 30, 31, 32], all: [10, 11, 12, 20, 21, 30, 31, 32, 33] };
const L0_ALL_LINKS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** 只留某几条连线 */
const onlyLinks = (ids) => ({ dropLinks: L0_ALL_LINKS.filter((id) => !ids.includes(id)) });
/** 填好提示词的那两个节点 */
const PROMPTS = { positive: { 20: [L0_PROMPT_A], 21: [''] }, negative: { 20: [L0_PROMPT_A], 21: [L0_NEGATIVE] } };
/** 到 K采样器 为止各节点的值（提示词空着、尺寸 1024）；K采样器 自己的值按阶段另给 */
const L0V = (extra = {}) => ({ 10: [UNET_BASE, 'default'], 20: [''], 21: [''], 30: [1024, 1024, 1], ...extra });

/** 文件名变量那张用的放大工作流：L0 的 9 节点 + 潜空间放大 + 第二个采样器。ks、up 是节点标题，保存前缀用变量引用它们 */
function hiresWorkflow() {
  const l0 = L0(false);
  // 连线是数组格式 [id, 源节点, 源槽, 目标节点, 目标槽, 类型]（官方模板也是这个格式）
  const by = (id) => l0.nodes.find((n) => n.id === id);
  const ks1 = by(31), dec = by(32), save = by(33);
  ks1.pos = [1000, 60]; ks1.title = 'ks1'; dec.pos = [1900, 110]; save.pos = [2300, 60];
  for (const n of [by(10), by(11), by(12), by(20), by(21), by(30)]) n.pos = [n.pos[0], n.pos[1] + 20];
  const up = { id: 80, type: 'LatentUpscaleBy', title: 'up', pos: [1400, 110], size: [300, 130], inputs: [{ name: 'samples', type: 'LATENT', link: 100 }, { name: 'upscale_method', type: 'COMBO', widget: { name: 'upscale_method' }, link: null }, { name: 'scale_by', type: 'FLOAT', widget: { name: 'scale_by' }, link: null }], outputs: [{ name: 'LATENT', type: 'LATENT', links: [101] }], widgets_values: ['bislerp', 1.5] };
  const ks2 = { id: 81, type: 'KSampler', title: 'ks', pos: [1780, 60], size: [320, 270], inputs: [{ name: 'model', type: 'MODEL', link: 102 }, { name: 'positive', type: 'CONDITIONING', link: 103 }, { name: 'negative', type: 'CONDITIONING', link: 104 }, { name: 'latent_image', type: 'LATENT', link: 101 }, ...ks1.inputs.slice(4).map((i) => ({ ...i, link: null }))], outputs: [{ name: 'LATENT', type: 'LATENT', links: [105] }], widgets_values: [42, 'fixed', 30, 4, 'euler', 'simple', 0.4], properties: {} };
  // ks1.LATENT 原来直连 VAEDecode，现在经 up → ks2
  ks1.outputs[0].links = [100];
  dec.inputs[0].link = 105;
  // 前缀的最后一段是文件名开头，要分目录就得让最后一段是目录名（末尾斜杠不算：os.path.basename('a/b/') 还是 b）
  save.widgets_values[0] = 'Anima/L4_hires_d%ks.denoise%_s%up.scale_by%/img';
  const src = (id) => l0.nodes.find((n) => n.id === id);
  const links = [
    [100, 'LATENT', 31, 0, 80, 0],
    [101, 'LATENT', 80, 0, 81, 3],
    [102, 'MODEL', 10, 0, 81, 0],
    [103, 'CONDITIONING', 20, 0, 81, 1],
    [104, 'CONDITIONING', 21, 0, 81, 2],
    [105, 'LATENT', 81, 0, 32, 0],
  ].map(([id, type, o, os, t, ts]) => [id, o, os, t, ts, type]);
  for (const [oid, slot, linkId] of [[10, 0, 102], [20, 0, 103], [21, 0, 104]]) src(oid).outputs[slot].links.push(linkId);
  // 原来 KSampler → VAEDecode 那条线要从 links 里删掉：只从采样器输出口上摘、数组里还留着，前端加载时两条线争同一个输入口
  return { ...l0, last_node_id: 81, last_link_id: 105, nodes: [...l0.nodes, up, ks2], links: [...l0.links.filter((l) => !(l[1] === 31 && l[3] === 32)), ...links] };
}

async function historyIds() {
  const h = await (await fetch(`${COMFY}/history?max_items=50`)).json();
  return new Set(Object.keys(h));
}
/** 等这次提交出现在 /history 里；提交被拒或执行出错就立刻报错，不要干等 */
async function waitHistory(before, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const h = await (await fetch(`${COMFY}/history?max_items=50`)).json();
    const fresh = Object.entries(h).filter(([id]) => !before.has(id));
    const failed = fresh.find(([, e]) => e.status?.status_str === 'error');
    if (failed) {
      const msg = (failed[1].status.messages || []).filter(([k]) => /error|execution/i.test(k)).map(([, v]) => JSON.stringify(v)).join(' ');
      throw new Error(`ComfyUI 执行出错：${msg.slice(0, 400)}`);
    }
    const done = fresh.find(([, e]) => e.outputs && Object.keys(e.outputs).length);
    if (done) return done[1];
    // 队列空了、历史上也没新增，说明前端压根没提交上去（多半是有对话框拦着）
    const q = await (await fetch(`${COMFY}/queue`)).json();
    if (!fresh.length && !q.queue_running.length && !q.queue_pending.length && Date.now() - t0 > 20000) {
      const dlg = await lastPage?.evaluate(`[...document.querySelectorAll('[role=dialog], .p-dialog, .comfy-modal')].filter((d) => d.getBoundingClientRect().width > 0).map((d) => d.innerText.trim().slice(0, 200)).join(' / ')`);
      throw new Error(`工作流没提交上去${dlg ? `，页面上的对话框：${dlg}` : ''}`);
    }
    await sleep(3000);
  }
  throw new Error('等出图超时');
}
let lastPage = null;

// ---------- 01-02 的 L1：常量（FIGURES 里的 l1-* 条目在求值时就要用，所以放在各张图之前；函数在下面的「01-02 步骤图的辅助函数」） ----------
const TURBO_LORA = 'anima-turbo-lora-v0.2.safetensors';
/** 整幅画布（L1 有 2800 宽）：2800×1100 的视口，scale 0.9，图坐标 (-350, -40) 落在 (100, 80) */
const VP_L1 = [2800, 1100];
const L1_ANCHOR = [[-350, -40], [100, 80]];
/** 近景的摆位（scale 1）：图坐标 → 视口点 */
const A_RS = [[-360, 460], [150, 200]]; // 分辨率选择器 + 空Latent图像
const A_LORA = [[820, 20], [150, 150]]; // LoRA加载器 / 切换 / K采样器 一带
const A_NUM = [[820, 150], [150, 150]]; // 整数 / 浮点数 / 两个 切换 / K采样器
const A_BOOL = [[820, 40], [150, 60]]; // 布尔值 和三个 切换
const SIDE_WORKFLOWS = 'button[aria-label^="工作流"]';
/** Turbo / Full 两张单图参照（figures-out/l1-turbo-vs-full 的 .api.json 两路各接一个 保存图像 跑出来的），缺了就现出 */
const REFS_DIR = join(ROOT, 'figures-out', 't10-refs');

/** 学习者照 01-01 存的 L0：9 节点的终值、L0_POS 布局；视图是存下去时的样子（scale 0.9，图坐标 (0, 0) 在 (420, 150)） */
const learnerL0 = () => ({ ...l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), extra: { ds: { scale: 0.9, offset: [420 / 0.9, 150 / 0.9] } } });
let workflowsBaseline = null;
const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
/** FIGURES 的 before 钩子：把学习者的 L0.json 放进服务端的 workflows/（走真实路径的几张要从侧栏「工作流」打开它）。用户本来就有 L0.json / L1.json 就不拍 */
async function installL0() {
  const before = await listWorkflows();
  if (before.includes('L0.json') || before.includes('L1.json')) throw new Error(`workflows/ 里已经有 L0.json / L1.json（${before.join(', ')}），不覆盖用户的文件`);
  workflowsBaseline = before;
  writeFileSync(join(USER_DIR, 'workflows', 'L0.json'), JSON.stringify(learnerL0()));
}
/** FIGURES 的 after 钩子：删掉放进去的 L0.json 和「另存为」写出来的 L1.json（服务端没有删除接口，直接删文件），核对列表回到开跑前 */
async function removeL0() {
  for (const f of ['L0.json', 'L1.json']) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}

/** 02-01 的整幅画布（L2 连 保存图像 拖开后有 3900 宽、1550 高）：2900×1250 的视口，scale 0.7，图坐标 (-400, -70) 落在 (100, 80)；各张之间节点不跳 */
const VP_L2 = [2900, 1250];
const L2_SCALE = 0.7;
const L2_ANCHOR = [[-400, -70], [100, 80]];
/** 02-01 新加的几列节点的 id（l2-stage.mjs 的 L2_NEW）：六个 浮点数、六个标签 字符串、六个采样器 字符串、五个 整数 */
const FLOATS = [44, 45, 46, 47, 48, 49], STRS = [53, 54, 55, 56, 57, 58], SAMPS = [60, 61, 62, 63, 64, 65], INTS = [67, 68, 69, 70, 71];
/** 01-02 加的 10 个节点，照加进来的顺序。切换 的 on_false / on_true / output 没连线时类型是 *，连上后前端改成实际类型（syncLinks） */
const L1_NEW = [
  { key: 'rs', id: 40, type: 'ResolutionSelector', pos: [-330, 490], size: [270, 150], widgets: ['1:1 (Square)', 1, 16], outputs: [['width', 'INT', '宽度'], ['height', 'INT', '高度']] },
  { key: 'lora', id: 41, type: 'LoraLoaderModelOnly', pos: [860, 60], size: [270, 82], widgets: [TURBO_LORA, 1], inputs: [['model', 'MODEL', '模型']], outputs: [['MODEL', 'MODEL', '模型']] },
  { key: 'sw1', id: 42, type: 'ComfySwitchNode', pos: [1190, 60], size: [270, 78], widgets: [false], switch: 'MODEL' },
  { key: 'i30', id: 43, type: 'PrimitiveInt', pos: [860, 190], size: [270, 82], widgets: [30, 'fixed'], outputs: [['INT', 'INT', '整数']] },
  { key: 'i8', id: 44, type: 'PrimitiveInt', pos: [860, 300], size: [270, 82], widgets: [8, 'fixed'], outputs: [['INT', 'INT', '整数']] },
  { key: 'f4', id: 45, type: 'PrimitiveFloat', pos: [860, 430], size: [270, 58], widgets: [4], outputs: [['FLOAT', 'FLOAT', '浮点']] },
  { key: 'f1', id: 46, type: 'PrimitiveFloat', pos: [860, 520], size: [270, 58], widgets: [1], outputs: [['FLOAT', 'FLOAT', '浮点']] },
  { key: 'sw2', id: 47, type: 'ComfySwitchNode', pos: [1190, 190], size: [270, 78], widgets: [false], switch: 'INT' },
  { key: 'sw3', id: 48, type: 'ComfySwitchNode', pos: [1190, 430], size: [270, 78], widgets: [false], switch: 'FLOAT' },
  { key: 'bool', id: 49, type: 'PrimitiveBoolean', pos: [860, 640], size: [270, 58], widgets: [false], toggle: ['value', 'BOOLEAN', '值'], outputs: [['BOOLEAN', 'BOOLEAN', '布尔']] },
];
const L1_ID = Object.fromEntries(L1_NEW.map((s) => [s.key, s.id]));
/** L1 的 14 条新连线，按课文里连出来的顺序：[id, 源, 源槽, 目标, 目标槽, 类型]。15 连上后 L0 的第 3 条（UNet加载器 直连 K采样器）就没了 */
const L1_LINKS = [
  [10, 40, 0, 30, 0, 'INT'], [11, 40, 1, 30, 1, 'INT'],
  [12, 10, 0, 42, 0, 'MODEL'], [13, 10, 0, 41, 0, 'MODEL'], [14, 41, 0, 42, 1, 'MODEL'], [15, 42, 0, 31, 0, 'MODEL'],
  [16, 43, 0, 47, 0, 'INT'], [17, 44, 0, 47, 1, 'INT'], [18, 47, 0, 31, 5, 'INT'],
  [19, 45, 0, 48, 0, 'FLOAT'], [20, 46, 0, 48, 1, 'FLOAT'], [21, 48, 0, 31, 6, 'FLOAT'],
  [22, 49, 0, 42, 2, 'BOOLEAN'], [23, 49, 0, 47, 2, 'BOOLEAN'], [24, 49, 0, 48, 2, 'BOOLEAN'],
];
/** 课文里连到某一步时已有的新连线（id 递增） */
const l1LinksUpto = (id) => L1_LINKS.map((l) => l[0]).filter((x) => x <= id);
/** K采样器 / VAE解码 / 保存图像 往右挪的距离：中间放两列（LoRA、整数、浮点数、布尔值 一列，三个 切换 一列），和官方模板一个排法 */
const L1_SHIFT = { KSampler: 640, VAEDecode: 640, SaveImage: 640 };
/** 03-01 选图面板那两张的视口（FIGURES 里在求值时就要用，所以放在前面）：面板约 640 高、开在下拉框下面，1000 高的视口放不下节点加面板 */
const VP_TALL = [1600, 1250];
/** 03-02 的整幅画布（L3_lora 练习段把 图像表格 / 保存图像 拖开后有 4555 宽、1650 高）：3100×1250 的视口，scale 0.65，图坐标 (-400, -70) 落在 (60, 80)；各张之间节点不跳（FIGURES 里求值时就要用，所以放在前面） */
const VP_L3L = [3100, 1250];
const L3L_SCALE = 0.65;
/** 03-05 的整幅画布（FIGURES 里求值时就要用，所以放在前面）：比 03-04 的 2100 宽再高一点，L4_2048 的节点从 y 600 到 2118（图像裁剪 下面那个 保存图像），2400 × 1400 的视口放得下 0.8 */
const VP_L4L = [2400, 1400];
/** L4L_NEW 里某个节点的落点（图坐标） */
const l4lPos = (key) => L4L_NEW.find((n) => n.key === key).pos;
const L3L_ANCHOR = [[-400, -70], [60, 80]];

// ---------- 各张图 ----------
const FIGURES = {
  /** 00-01 界面地图：左侧栏、顶栏、Run 栏、右侧面板 */
  'setup-ui': { viewport: [1600, 1000], async run(page) {
    await page.call('load', L0(true), 'L0 · 9 节点');
    await page.call('cleanUi');
    await page.call('rightPanel', true);
    // 选中 K采样器，右侧面板才有内容可看（取消选中面板会清空，所以保留选中）
    await page.evaluate(`(() => { const n = app.graph._nodes.find((n) => n.type === 'KSampler'); app.canvas.selectNodes([n]); return n.id; })()`);
    await page.call('fit', { x: 56, y: 130, w: 1600 - 56 - 309, h: 1000 - 130 - 80 }, 80, 0.7, false);
    await sleep(1200);
    // 任务队列浮层是延迟挂载的，开头那次不一定扑得到，截图前再清一遍
    const cleaned = await page.call('cleanUi');
    if (DEBUG) console.log(`  [cleanUi before capture] ${JSON.stringify(cleaned)}`);
    await page.call('rightPanel', true);
    const a = await page.evaluate(`(() => {
      // DOMRect 经 JSON 会变成空对象，先转成普通对象
      const rect = (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; };
      const up = (el, minH) => { let p = el; while (p && p.getBoundingClientRect().height < minH) p = p.parentElement; return p; };
      const tab = [...document.querySelectorAll('[role=tab]')].find((e) => /^(参数|Properties)$/.test(e.innerText.trim()));
      return {
        left: rect(document.querySelector('nav.side-tool-bar-container')),
        tabs: rect(document.querySelector('.workflow-tabs')),
        run: rect(document.querySelector('.actionbar')),
        right: rect(up(tab, 500)),
      };
    })()`);
    await page.call('annotate', [
      { kind: 'label', x: a.left.right + 14, y: a.left.bottom - 150, text: '① 左侧栏', sub: '主菜单 · 节点库 · 模型库 · 工作流', color: C.blue },
      { kind: 'label', x: a.tabs.right + 96, y: 2, text: '② 顶栏', sub: '工作流标签页；旁边 + 新建', color: C.green },
      { kind: 'label', x: a.run.x, y: a.run.bottom + 14, text: '③ Run 栏', sub: '批量次数 · 运行 · 队列模式', color: C.amber },
      { kind: 'label', right: 1600 - a.right.x + 14, y: 1000 - 34 - 150, text: '④ 右侧面板', sub: '选中节点的参数 / 信息 / 设置', color: C.pink },
    ]);
    await page.call('nextFrame');
    return page.capture(null, 'setup-ui');
  } },

  /** 01-01 L0 连线，标注端口颜色与数据类型 */
  'l0-pipeline': { viewport: [2100, 1000], async run(page) {
    await page.call('load', L0(true), 'L0 · 9 节点');
    await page.call('cleanUi');
    await page.call('rightPanel', false);
    const [vw, vh] = [2100, 1000];
    const area = { x: 70, y: 50, w: vw - 90, h: vh - 110 };
    const r = await page.call('fit', area, 60, 1, false);
    const mids = await page.call('linkMidpoints');
    const chips = [];
    for (const type of ['MODEL', 'CLIP', 'VAE', 'CONDITIONING', 'LATENT', 'IMAGE']) {
      if (mids[type]) chips.push([type, await page.call('typeColor', type)]);
    }
    await page.call('nextFrame');
    const img = await page.capture({ ...padRect(r, 50, vw, vh), width: Math.min(r.x + r.w + 50, area.x + area.w) - Math.max(r.x - 50, 0) }, 'l0-pipeline');
    const legend = `<div style="display:flex;flex-wrap:wrap;gap:14px 34px;align-items:center;">${chips.map(([type, col]) => `<span style="display:inline-flex;align-items:center;gap:12px;font-size:24px;font-weight:700;font-family:Consolas,'Cascadia Mono',monospace;"><i style="width:22px;height:22px;border-radius:50%;background:${col};border:3px solid #fff;box-sizing:border-box;"></i>${type}</span>`).join('')}<span style="font-size:21px;color:#c9c9d2;font-weight:400;margin-left:10px;">端口和连线的颜色表示它传的数据类型，同一种颜色才能相连</span></div>`;
    return compose(page, `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="display:flex;flex-direction:column;gap:28px;padding:36px;width:${Math.round(r.w + 100)}px;box-sizing:border-box;">${block('L0 基线管线：9 个节点、9 条线', img)}${legend}</div></body></html>`, Math.round(r.w + 100));
  } },

  /** 01-02 L1 连线全图：三处改动 */
  'l1-wiring': { viewport: [2800, 1100], async run(page) {
    await page.call('unpackTemplate', await fetchTemplate());
    await page.evaluate(`(() => { const ws = app.extensionManager.workflow; try { ws.renameWorkflow(ws.activeWorkflow, 'L1 · 19 节点'); } catch {} return true; })()`);
    await page.call('cleanUi');
    await page.call('deselect');
    await page.call('rightPanel', false);
    const [vw, vh] = [2800, 1100];
    const r = await page.call('fit', { x: 70, y: 50, w: vw - 100, h: vh - 50 - 60 }, 110, 1, true);
    const sw = await page.call('switches');
    const modelSwitch = sw.find((s) => s.slot === 'model')?.id;
    const corners = await page.call('corners', ['ResolutionSelector', 'EmptyLatentImage', 'LoraLoaderModelOnly', 'PrimitiveBoolean', 'PrimitiveInt', 'PrimitiveFloat', 'ComfySwitchNode']);
    const pin = (x, y, text, color) => ({ kind: 'pin', x: x - 16, y: y - 16, text, color });
    const pins = [];
    for (const c of corners) {
      if (c.type === 'ResolutionSelector' || c.type === 'EmptyLatentImage') pins.push(pin(c.x, c.y, '①', C.blue));
      else if (c.type === 'LoraLoaderModelOnly' || (c.type === 'ComfySwitchNode' && c.id === modelSwitch)) pins.push(pin(c.x, c.y, '②', C.green));
      else if (c.type === 'PrimitiveBoolean') { pins.push(pin(c.x, c.y, '②', C.green)); pins.push(pin(c.x + 40, c.y, '③', C.amber)); }
      else pins.push(pin(c.x, c.y, '③', C.amber));
    }
    await page.call('annotate', pins);
    await page.call('nextFrame');
    const img = await page.capture(padRect(r, 60, vw, vh), 'l1-wiring');
    const legend = `<section style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;">
      ${[['①', C.blue, '画布尺寸', '空Latent图像的 width / height 改成输入口，由分辨率选择器驱动'],
        ['②', C.green, '模型开关', 'UNETLoader 一路直连、一路经 Turbo LoRA，进切换节点；由同一个布尔值选'],
        ['③', C.amber, '步数与 CFG 开关', '两套整数（30 / 8）与两套浮点（4 / 1）各进一个切换节点，也由那个布尔值选']]
        .map(([n, col, t, d]) => `<div style="border:2px solid ${col};border-radius:12px;padding:16px 20px;background:#1b1b1f;"><div style="font-size:24px;font-weight:700;margin-bottom:8px;"><span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:${col};color:#141414;text-align:center;line-height:34px;margin-right:10px;font-weight:800;">${n}</span>${t}</div><div style="font-size:20px;line-height:1.5;color:#d6d6dd;">${d}</div></div>`).join('')}
    </section>`;
    return compose(page, `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="display:flex;flex-direction:column;gap:30px;padding:36px;width:${Math.round(r.w + 120)}px;box-sizing:border-box;">${block('L1 = 官方模板子图展开后的 19 个节点（与 L0 相比改了三处）', img)}${legend}</div></body></html>`, Math.round(r.w + 120));
  } },

  /** 03-03 收成子图后的画布 */
  'review-subgraph': { viewport: [1600, 1100], async run(page) {
    await page.call('load', await fetchTemplate(), 'L1_subgraph');
    await page.call('cleanUi');
    await page.call('rightPanel', false);
    const info = await page.call('useSubgraph', 'Anima T2T');
    console.log(`\n  子图对外暴露：${info.inputs.join(', ')} `);
    await page.call('setSize', 'SaveImage', 330, 430);
    // 便签在左，子图居中，分辨率选择器在子图下方，保存图像在右
    await page.evaluate(`(() => { const g = app.graph; const sg = g._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
      const save = g._nodes.find((n) => n.type === 'SaveImage'); const res = g._nodes.find((n) => n.type === 'ResolutionSelector');
      sg.pos[0] = -420; sg.pos[1] = 100; save.pos[0] = sg.pos[0] + sg.size[0] + 180; save.pos[1] = 140; res.pos[0] = sg.pos[0]; res.pos[1] = sg.pos[1] + sg.size[1] + 70; res.size = res.computeSize();
      app.canvas.setDirty(true, true); return true; })()`);
    // 课里要求便签写三样：当前参数基线表、四条纪律、文件放哪（便签节点会渲染 Markdown，表格能用）
    const note = [
      '## 当前参数基线（起点值）',
      '',
      '| | Full | Turbo |',
      '|---|---|---|',
      '| steps | 30 | 8 |',
      '| cfg | 4 | 1（负向无效） |',
      '| sampler / scheduler | euler / simple | 同左 |',
      '| 分辨率 | 1024²，16 的倍数 | 同左 |',
      '',
      '模型：anima-base-v1.0 · qwen_3_06b_base · qwen_image_vae · anima-turbo-lora-v0.2',
      '',
      '## 四条纪律',
      '',
      '1. 固定种子（K采样器 seed 设 fixed）',
      '2. 一次只改一个变量，改完拼图对比',
      '3. Turbo 试稿，Base 出成品',
      '4. 固定分辨率，调参时画幅不动',
      '',
      '## 文件放哪',
      '',
      '`ComfyUI-Shared/models/` 下：`diffusion_models`、`text_encoders`、`vae`、`loras`',
    ].join('\n');
    await page.call('addNote', note, -1030, 100, 560, 560);
    await page.call('deselect');
    const [vw, vh] = [1600, 1100];
    const r = await page.call('fit', { x: 70, y: 100, w: vw - 100, h: vh - 100 - 60 }, 40, 1, false);
    await page.call('nextFrame');
    return page.capture(padRect(r, 40, vw, vh, { x: 56, y: 90 }), 'review-subgraph');
  } },

  /** 03-03 节点库里自己的蓝图 */
  'review-library': { viewport: [1600, 1000], async run(page) {
    await page.call('load', await fetchTemplate(), 'L1_subgraph');
    await page.call('cleanUi');
    await page.call('useSubgraph', 'Anima T2T');
    await page.call('publish', 'Anima T2T');
    // 发布后的蓝图在“子图蓝图”下自己的文件夹里（我的蓝图 › User）；文件夹的叫法不确定，中英文各试一次，以面板里看得到 Anima T2T 为准
    let panel = await page.call('openLibrary', ['我的蓝图', 'User'], 'Anima T2T');
    if (!panel.hit) {
      console.log(`\n  面板文字：${panel.text.replace(/\n+/g, ' | ').slice(0, 400)} `);
      panel = await page.call('openLibrary', ['My Blueprints', 'User'], 'Anima T2T');
    }
    if (!panel.hit) throw new Error(`节点库面板里没看到 Anima T2T：${panel.text.replace(/\n+/g, ' | ').slice(0, 300)}`);
    await page.call('nextFrame');
    const x = Math.max(0, panel.x - 56);
    return page.capture({ x, y: panel.y, width: Math.min(panel.x + panel.w, 1600) - x, height: panel.h }, 'review-library');
  } },
  /** 05-03 输出目录按参数分目录：走前端跑 3 次放大，保存前缀用变量。历史里已有这三组参数的产物就直接复用，--regen 才重新出图 */
  'l8-filenames': { viewport: [1600, 1000], async run(page) {
    const combos = [[0.4, 1.5], [0.35, 1.5], [0.4, 1.25]];
    const isOurs = (f) => /^Anima[\\/]L4_hires_d([\d.]+)_s([\d.]+)[\\/]/.exec(`${f.subfolder}/${f.filename}`);
    let runs = [];
    if (!process.argv.includes('--regen')) {
      const h = await (await fetch(`${COMFY}/history?max_items=40`)).json();
      const seen = new Map();
      for (const e of Object.values(h)) for (const f of Object.values(e.outputs || {}).flatMap((o) => o.images || [])) {
        const m = isOurs(f);
        if (m) seen.set(`${m[1]}_${m[2]}`, [{ subfolder: f.subfolder, filename: f.filename }]);
      }
      runs = combos.filter(([d, s]) => seen.has(`${d}_${s}`)).map(([d, s]) => ({ d, s, files: seen.get(`${d}_${s}`) }));
      if (runs.length < combos.length) runs = [];
      else console.log('\n  历史里已有三组参数的产物，直接复用（要重新出图加 --regen）');
    }
    if (!runs.length) {
      await page.call('load', hiresWorkflow(), 'L4 · 文件名变量');
      await page.call('cleanUi');
      if (DEBUG) {
        const probe = await page.evaluate(`(async () => { const r = await app.graphToPrompt(); return { nodes: Object.keys(r.output).length, errors: r.errors ?? null, save: Object.values(r.output).find((n) => n.class_type === 'SaveImage')?.inputs?.filename_prefix }; })()`);
        console.log(`\n  [graphToPrompt] ${JSON.stringify(probe)}`);
      }
      if (DRY) throw new Error('--dry：只看上面的序列化结果');
      for (const [d, s] of combos) {
        await page.call('setWidgets', 'ks', { denoise: d });
        await page.call('setWidgets', 'up', { scale_by: s });
        const before = await historyIds();
        process.stdout.write(`\n  跑 denoise ${d} / ×${s} … `);
        const q = await page.call('queue');
        lastPage = page;
        if (DEBUG) console.log(`\n  [queue] ${JSON.stringify(q)}`);
        const entry = await waitHistory(before, 8 * 60 * 1000);
        const files = Object.values(entry.outputs).flatMap((o) => o.images || []);
        runs.push({ d, s, files });
        console.log(files.map((f) => `${f.subfolder}/${f.filename}`).join(', ') || '（没有产物）');
      }
      if (runs.some((r) => r.files.some((f) => /%/.test(`${f.subfolder}/${f.filename}`)))) throw new Error('保存前缀里的 %变量% 没被解析，原样进了文件名——这一版前端不支持，先别出这张图');
    }
    // 按子目录归组
    const tree = new Map();
    for (const r of runs) for (const f of r.files) {
      const k = `${f.subfolder}/${f.filename}`.replace(/\\/g, '/').split('/').slice(0, -1).join('/');
      if (!tree.has(k)) tree.set(k, []);
      tree.get(k).push(f);
    }
    const rows = [...tree.entries()].sort().map(([dir, files]) => `<div style="display:flex;align-items:center;gap:16px;padding:14px 22px;border-bottom:1px solid #2a2a2e;">
        <svg width="32" height="32" viewBox="0 0 24 24" style="flex:none;"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span style="font-size:24px;font-weight:700;min-width:640px;font-family:Consolas,'Cascadia Mono',monospace;">${dir}/</span>
        <span style="color:#a9a9b4;font-size:19px;">${files.length} 张</span>
        <span style="color:#8f8f99;font-size:18px;font-family:Consolas,monospace;margin-left:auto;">${files.map((f) => f.filename).join('  ')}</span></div>`).join('');
    const html = `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:40px;width:1560px;box-sizing:border-box;">
      <div style="font-size:30px;font-weight:700;margin:0 0 8px;">output/Anima/ —— 每个参数组合一个子目录</div>
      <div style="font-size:20px;color:#b5b5c0;margin:0 0 26px;line-height:1.6;">保存图像的前缀写的是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima/L4_hires_d%ks.denoise%_s%up.scale_by%/img</code>（ks、up 是两个节点的标题）。前缀的最后一段 img 是文件名开头，前面每一段是一个目录，所以同一工作流跑 3 组参数，图就按参数自动分进 3 个子目录，不会混在一起。</div>
      <div style="border:1px solid #333;border-radius:12px;overflow:hidden;background:#1b1b1f;">${rows}</div></div></body></html>`;
    return compose(page, html, 1560);
  } },

  // ================= 01-01 步骤图（手把手课文） =================
  // 每张都 fresh：重新打开页面，上一张的标签页、弹层、标注不串。静态画面用 l0Stage 摆（节点子集 + 布局同 l0-pipeline），
  // 弹层用 CDP 原生输入触发；近景用 closeUp（控件行的矩形并集 → 裁剪），整幅画布用 canvasView（2100 宽视口，scale 1）。
  // 控件行框出控件、编号贴在行的左边；端口圆点的编号贴在节点外侧，用这种类型在画布上的实际颜色。都不盖住界面上的字。

  /** 第 7 步：画布左上角的 UNet加载器（第 8 步之前，下拉框里还是列表的第一个） */
  'l0-unet-placed': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage([10], { values: { 10: [UNET_FIRST, 'default'] } }), 'Unsaved Workflow',
      `{ unet: ${N(10)}, unetName: ${W(10, 'unet_name')}, adv: P.domRect('[data-node-id="10"] [data-testid=advanced-inputs-button]'), dot: ${S('10-out-0')} }`);
    const col = await typeColors(page, ['MODEL']);
    return shot(page, clip, 'l0-unet-placed', [...rowPin(r.unetName, '①'), pinBeside(r.adv, '②', C.blue, 'right'), dotPin(r.dot, '③', col.MODEL)]);
  } },

  /** 第 9 步：加载CLIP 的两个下拉框与 CLIP 圆点，上方是已选好的 UNet加载器 */
  'l0-cliploader-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow',
      `{ unet: ${N(10)}, clip: ${N(11)}, name: ${W(11, 'clip_name')}, type: ${W(11, 'type')}, dot: ${S('11-out-0')} }`);
    const col = await typeColors(page, ['CLIP']);
    return shot(page, clip, 'l0-cliploader-values', [...rowPin(r.name, '①'), ...rowPin(r.type, '②'), dotPin(r.dot, '③', col.CLIP)]);
  } },

  /** 第 10 步：加载VAE 的下拉框与 VAE 圆点 */
  'l0-vaeloader-value': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow',
      `{ vae: ${N(12)}, name: ${W(12, 'vae_name')}, dot: ${S('12-out-0')} }`);
    const col = await typeColors(page, ['VAE']);
    return shot(page, clip, 'l0-vaeloader-value', [...rowPin(r.name, '①'), dotPin(r.dot, '②', col.VAE)]);
  } },

  /** 三个加载器段末的整幅画布 */
  'l0-canvas-loaders': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'L0', `{ a: ${N(10)}, b: ${N(11)}, c: ${N(12) } }`);
    return shot(page, clip, 'l0-canvas-loaders');
  } },

  /** 第 12 步：刚从 加载CLIP 拖出来的 CLIP文本编码，线已连上、还没改名 */
  'l0-textencode-connected': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V(), titles: { 20: 'CLIP文本编码' } }), 'L0', `{ clip: ${N(11)}, enc: ${N(20) }, dot: ${S('11-out-0')} }`);
    return shot(page, clip, 'l0-textencode-connected');
  } },

  /** 第 14 步：改名成 Positive */
  'l0-renamed-positive': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V() }), 'L0', `{ clip: ${N(11)}, enc: ${N(20)} }`);
    return shot(page, clip, 'l0-renamed-positive');
  } },

  /** 第 15 步：Positive 正下方多了一个 Negative，还没连线 */
  'l0-negative-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.negative, { ...onlyLinks([1]), values: L0V() }), 'L0', `{ pos: ${N(20)}, neg: ${N(21)}, dot: ${S('21-in-0')} }`);
    return shot(page, clip, 'l0-negative-added', [{ kind: 'box', x: r.dot.x - 70, y: r.neg.y - 36, w: r.neg.w + 80, h: r.neg.h + 44, color: C.amber }]);
  } },

  /** 第 16 步：加载CLIP → Negative 的第二条黄线 */
  'l0-link-clip-negative': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-clip-negative', '11-out-0', '21-in-0', 'CLIP', l0Stage(L0_UP_TO.negative, { values: L0V() }));
  } },

  /** 提示词编码段末的整幅画布 */
  'l0-canvas-encoded': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.negative, { values: L0V() }), 'L0', `{ a: ${N(10)}, b: ${N(11)}, c: ${N(12)}, d: ${N(20)}, e: ${N(21)} }`);
    return shot(page, clip, 'l0-canvas-encoded');
  } },

  /** 第 17 步：空Latent图像 的三个值 */
  'l0-emptylatent-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.latent, { values: L0V() }), 'L0',
      `{ node: ${N(30)}, w: ${W(30, 'width')}, h: ${W(30, 'height')}, b: ${W(30, 'batch_size')} }`);
    return shot(page, clip, 'l0-emptylatent-values', [...rowPin(r.w, '①'), ...rowPin(r.h, '②'), ...rowPin(r.b, '③')]);
  } },

  /** 第 18 步：刚加上的 K采样器 */
  'l0-ksampler-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2]), values: L0V({ 31: KS_ADDED }) }), 'L0', `{ ks: ${N(31)} }`);
    return shot(page, clip, 'l0-ksampler-added');
  } },

  /** 第 19–22 步：四条线各一张 */
  'l0-link-model': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-model', '10-out-0', '31-in-0', 'MODEL', l0Stage(L0_UP_TO.ks, { ...onlyLinks([3]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-positive': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-positive', '20-out-0', '31-in-1', 'CONDITIONING', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 4]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-negative': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-negative', '21-out-0', '31-in-2', 'CONDITIONING', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2, 5]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-latent': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-latent', '30-out-0', '31-in-3', 'LATENT', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2, 4, 5, 6]), values: L0V({ 31: KS_ADDED }) }));
  } },

  /** 第 23 步：种子已改成 42，按钮还是随机值的样子（第 24 步要点它） */
  'l0-seed-42': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0', `{ ks: ${N(31)}, seed: ${W(31, 'seed')}, btn: ${valCtrl(31)} }`);
    return shot(page, clip, 'l0-seed-42', [...rowPin(r.seed, '①'), abovePin(r.btn, '②')]);
  } },

  /** 第 26 步：六栏都填好，每个控件旁标着编号 */
  'l0-ksampler-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_FINAL }) }), 'L0',
      `{ ks: ${N(31)}, seed: ${W(31, 'seed')}, steps: ${W(31, 'steps')}, cfg: ${W(31, 'cfg')}, sampler: ${W(31, 'sampler_name')}, sched: ${W(31, 'scheduler')}, denoise: ${W(31, 'denoise')} }`);
    return shot(page, clip, 'l0-ksampler-values', [...rowPin(r.seed, '①'), ...rowPin(r.steps, '②'), ...rowPin(r.cfg, '③'), ...rowPin(r.sampler, '④'), ...rowPin(r.sched, '⑤'), ...rowPin(r.denoise, '⑥')]);
  } },

  /** 采样段末的整幅画布 */
  'l0-canvas-sampler': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_FINAL }) }), 'L0', `{ a: ${N(10)}, b: ${N(31)} }`);
    return shot(page, clip, 'l0-canvas-sampler');
  } },

  /** 第 27 步：刚加上的 VAE解码 */
  'l0-vaedecode-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.dec, { ...onlyLinks([1, 2, 3, 4, 5, 6]), values: L0V({ 31: KS_FINAL }) }), 'L0', `{ dec: ${N(32)} }`, { anchor: ANCHOR_DEC });
    return shot(page, clip, 'l0-vaedecode-added');
  } },

  /** 第 28–29、31 步：解码与保存的三条线 */
  'l0-link-ksampler-decode': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-ksampler-decode', '31-out-0', '32-in-0', 'LATENT', l0Stage(L0_UP_TO.dec, { ...onlyLinks([1, 2, 3, 4, 5, 6, 7]), values: L0V({ 31: KS_FINAL }) }), { anchor: ANCHOR_KS });
  } },
  'l0-link-vae-decode': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-vae-decode', '12-out-0', '32-in-1', 'VAE', l0Stage(L0_UP_TO.dec, { values: L0V({ 31: KS_FINAL }) }), { scale: 0.9, anchor: [[0, 10], [76, 120]] });
  } },
  'l0-link-decode-save': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-decode-save', '32-out-0', '33-in-0', 'IMAGE', l0All({}), { anchor: ANCHOR_DEC });
  } },

  /** 第 30 步：刚加上的 保存图像，文件名前缀还是 ComfyUI */
  'l0-saveimage-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ ...onlyLinks([1, 2, 3, 4, 5, 6, 7, 8]), prefix: 'ComfyUI' }), 'L0', `{ save: ${N(33)} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l0-saveimage-added');
  } },

  /** 第 32 步：文件名前缀改成 Anima/L0 */
  'l0-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prefix: 'Anima/L0' }), 'L0', `{ save: ${N(33)} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l0-filename-prefix');
  } },

  /** 第 33 / 34 步：填好的 Positive、Negative */
  'l0-positive-filled': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prompts: PROMPTS.positive }), 'L0', `{ enc: ${N(20)} }`, { pad: 80 });
    return shot(page, clip, 'l0-positive-filled');
  } },
  'l0-negative-filled': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prompts: PROMPTS.negative }), 'L0', `{ enc: ${N(21)} }`, { pad: 80 });
    return shot(page, clip, 'l0-negative-filled');
  } },

  /** 填完提示词的整幅画布 */
  'l0-canvas-prompts': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), 'L0', `{ a: ${N(10)}, b: ${N(33)} }`);
    return shot(page, clip, 'l0-canvas-prompts');
  } },

  // ---- 弹层：CDP 原生输入触发，打开 → 截 → Escape，收尾用 P.overlays() 确认弹层为空 ----

  /** 第 1 / 38 步：顶栏「+」与多出来的 Unsaved Workflow 标签页 */
  'l0-new-tab': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const before = await page.call('tabs');
    await clickPlus(page);
    const r = await rects(page, `{ plus: P.center(${JSON.stringify(PLUS)}), tabs: P.domRect('.workflow-tabs') }`);
    const after = await page.call('tabs');
    if (after.length !== before.length + 1) throw new Error(`点「+」后标签页没多一个：${JSON.stringify({ before, after })}`);
    return shot(page, TABC, 'l0-new-tab', [
      pinBeside(r.plus, '①', C.blue, 'right'),
      label(r.plus.x + r.plus.w + 62, 4, '点这里：新建一张空白工作流', C.blue, '多出来的标签页叫 Unsaved Workflow，名字后面可能带 (2)'),
    ]);
  } },

  /** 第 2 步：Ctrl+S 的保存对话框（近景，2026-11-28 冷跑后从整屏改成对话框裁剪：整屏缩略图上看不清输入框和「确认」）。只打开 → 截 → Escape，不点确认，workflows/ 不会多出文件 */
  'l0-save-dialog': { fresh: true, viewport: VP, async run(page) {
    await tidy(page, { panel: true });
    await clickPlus(page);
    await page.key('s', { ctrl: true });
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('Ctrl+S 后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(800, 900);
    await page.call('wait', 600);
    const r = await rects(page, `(() => { const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)), selected: i ? (i.selectionEnd - i.selectionStart) : 0 }; })()`);
    if (!r.input || !r.ok) throw new Error('保存对话框里没找到输入框 / 确认按钮');
    if (r.selected < 1) throw new Error('输入框里的文字没有全选');
    const png = await shot(page, cropAround(r.dlg, { pad: 160 }, VP), 'l0-save-dialog', [pin(r.input.right - 24, r.input.y + r.input.h / 2, '①'), pin(r.ok.right - 24, r.ok.y + r.ok.h / 2, '②')]);
    await page.key('Escape');
    await sleep(700);
    await page.parkMouse(800, 600);
    const left = (await page.call('overlays')).filter((o) => !/创建空白工作流/.test(o.text));
    if (left.length) throw new Error('Escape 后弹层没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 3 步：输入 L0、回车（等于点「确认」）。这是真实的保存，会写服务端的 workflows/L0.json：用户已有同名文件就不拍（不覆盖别人的），
   *  拍完把文件删掉（服务端没有删除接口，直接删文件），再核对 workflows/ 列表回到开跑前 */
  'l0-tab-renamed': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
    const before = await listWorkflows();
    if (before.includes('L0.json')) throw new Error(`workflows/ 里已经有 L0.json（${before.join(', ')}），不覆盖用户的文件`);
    const file = join(USER_DIR, 'workflows', 'L0.json');
    try {
      await saveAsL0(page);
      await settle(page, 800, 600);
      const r = await rects(page, `{ l0: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => /^L0/.test((b.innerText || '').trim()))) }`);
      if (!r.l0) throw new Error('顶栏没找到叫 L0 的标签页');
      return await shot(page, TABC, 'l0-tab-renamed', [{ kind: 'box', x: r.l0.x - 4, y: -1, w: r.l0.w + 8, h: 40, color: C.green }]);
    } finally {
      if (existsSync(file)) rmSync(file);
      const after = await listWorkflows();
      if (JSON.stringify(after) !== JSON.stringify(before)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
    }
  } },

  /** 第 38 步：L0 存好之后再点「+」，多出一张空白的 Unsaved Workflow，L0 还在。同样走真实保存，拍完删 workflows/L0.json */
  'l0-new-tab-l0': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
    const before = await listWorkflows();
    if (before.includes('L0.json')) throw new Error(`workflows/ 里已经有 L0.json（${before.join(', ')}），不覆盖用户的文件`);
    const file = join(USER_DIR, 'workflows', 'L0.json');
    try {
      await saveAsL0(page);
      // 存成 L0 后只留这一张标签页（页面自带的那张 Unsaved Workflow 不在课文里），再点「+」
      await page.call('ensureBlankTab');
      await clickPlus(page);
      await settle(page, 800, 600);
      const r = await rects(page, `{ tabs: P.tabs(), plus: P.center(${JSON.stringify(PLUS)}), unsaved: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => /^Unsaved Workflow/.test((b.innerText || '').trim()))) }`);
      if (r.tabs.length !== 2 || !r.unsaved) throw new Error(`点「+」后标签页不对：${JSON.stringify(r.tabs)}`);
      return await shot(page, TABC, 'l0-new-tab-l0', [pinBeside(r.plus, '①', C.blue, 'right'), { kind: 'box', x: r.unsaved.x - 4, y: -1, w: r.unsaved.w + 8, h: 40, color: C.green }]);
    } finally {
      if (existsSync(file)) rmSync(file);
      const after = await listWorkflows();
      if (JSON.stringify(after) !== JSON.stringify(before)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
    }
  } },

  /** 第 4 步：双击后弹出的搜索框（空状态） */
  'l0-search-empty': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const sb = await openSearch(page, { x: 1000, y: 560 });
    // 鼠标停在输入框上：学习者的光标就在那里，也不会带出结果行的悬停高亮
    await page.parkMouse(sb.input.x + 60, sb.input.y + sb.input.h / 2);
    const clip = searchClip(sb.rect);
    const png = await shot(page, clip, 'l0-search-empty', [pin(sb.input.x + 22, sb.input.y - 24, '①')]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 5 步：输入 UNETLoader 后的列表，第一条「UNet加载器」被标出 */
  'l0-search-unetloader': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const sb = await openSearch(page, { x: 1000, y: 560 });
    await page.insertText('UNETLoader');
    await sleep(900);
    const sb2 = await page.call('searchBox');
    await page.parkMouse(sb2.input.x + 200, sb2.input.y + sb2.input.h / 2);
    const first = sb2.rows[0];
    if (!first || !/UNet加载器/.test(first.text)) throw new Error('第一条不是 UNet加载器：' + JSON.stringify(sb2.rows));
    const clip = searchClip(sb2.rect);
    const png = await shot(page, clip, 'l0-search-unetloader', [
      { kind: 'box', x: first.rect.x - 6, y: first.rect.y - 4, w: first.rect.w + 12, h: first.rect.h + 8, color: C.amber },
      pinBeside(first.rect, '①', C.amber, 'right'),
    ]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 6 步：回车之后，节点贴在鼠标下面 */
  'l0-node-follows-cursor': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const at = { x: 760, y: 470 };
    await openSearch(page, at);
    await page.insertText('UNETLoader');
    await sleep(700);
    const count = await page.evaluate(`app.graph._nodes.length`);
    await page.key('Enter');
    await sleep(900);
    const n = await page.evaluate(`(() => { const P = window.__shot; const g = app.graph; const n = g._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { count: g._nodes.length, type: n.type, rect: P.nodeRect(n.id), popups: P.overlays().length }; })()`);
    if (n.count !== count + 1 || n.type !== 'UNETLoader' || n.popups) throw new Error('回车后没加上节点或搜索框没关：' + JSON.stringify(n));
    const clip = cropAround(n.rect, { pad: 170, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'l0-node-follows-cursor', [pin(at.x, at.y, '①'), label(at.x + 40, at.y + 36, '鼠标在这里，节点贴着它走', C.blue, '移动鼠标把节点带走，到位置后点一下才放下')]);
  } },

  /** 第 8 步：点开 UNet名称 后的下拉列表，anima-base-v1.0 那项被标出 */
  'l0-unet-dropdown': { fresh: true, viewport: VP, async run(page) {
    const { r } = await closeUp(page, l0Stage([10], { values: { 10: [UNET_FIRST, 'default'] } }), 'Unsaved Workflow', `{ node: ${N(10)}, combo: P.domRect('[data-node-id="10"] [data-widget-name="unet_name"] button[role=combobox]') }`);
    await page.click(r.combo.x + r.combo.w / 2, r.combo.y + r.combo.h / 2);
    const pop = await page.call('waitOverlay', 'anima-base-v1\\.0', 4000);
    if (!pop) throw new Error('点下拉框后没有列表：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(r.node.x - 60, r.node.y + 200);
    const d = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const opt = w ? [...w.querySelectorAll('[role=option]')].find((e) => /anima-base-v1\\.0/.test(e.innerText)) : null; return { popper: P.rect(w), opt: P.rect(opt), optText: opt?.innerText.trim() }; })()`);
    if (!d.opt) throw new Error('下拉里没有 anima-base-v1.0.safetensors');
    const clip = cropAround(union(r.node, d.popper), { pad: 110, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-unet-dropdown', [
      { kind: 'box', x: d.opt.x + 2, y: d.opt.y + 2, w: d.opt.w - 4, h: d.opt.h - 4, color: C.amber },
      pinBeside(d.opt, '①', C.amber, 'left'),
    ]);
    await page.key('Escape'); await sleep(500);
    if (await page.evaluate(`!!document.querySelector('[data-reka-popper-content-wrapper]')`)) throw new Error('Escape 后下拉没关');
    return png;
  } },

  /** 第 11 步：从 加载CLIP 的 CLIP 圆点拖到空白处松手，弹出带筛选标签的搜索框 */
  'l0-link-search': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { r } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow', `{ dot: ${S('11-out-0')}, clip: ${N(11)} }`);
    const to = { x: 1500, y: 600 };
    await page.drag({ x: r.dot.x + 4, y: r.dot.y + 4 }, to);
    const sb = await page.call('searchBox');
    if (!sb || !/输入/.test(sb.text)) throw new Error('松手后没有带筛选标签的搜索框：' + JSON.stringify(sb));
    const links = await page.evaluate(`app.graph.links.size`);
    if (links !== 0) throw new Error(`松手后多出了连线（${links} 条）`);
    await page.parkMouse(sb.input.x + 60, sb.input.y + sb.input.h / 2);
    const chip = await rects(page, `(() => { const d = [...document.querySelectorAll('[role=dialog]')].find((x) => /搜索节点/.test(x.innerText)); const el = [...(d?.querySelectorAll('button, span, div') || [])].find((e) => { const b = e.getBoundingClientRect(); return /^输入/.test((e.innerText || '').trim()) && b.height > 10 && b.height < 40 && b.width > 30 && b.width < 200; }); return { chip: P.rect(el), text: el?.innerText.trim() }; })()`);
    // 从 加载CLIP 的左边起到搜索框的右缘：左面看到拖线的起点，右面不带出对话框旁边的节点预览卡
    const x0 = Math.round(r.clip.x - 40);
    const clip = { x: x0, y: Math.round(sb.rect.y - 60), width: Math.round(sb.rect.right + 8 - x0), height: Math.round(sb.rect.h + 120) };
    const png = await shot(page, clip, 'l0-link-search', [
      dotPin(r.dot, '①', (await typeColors(page, ['CLIP'])).CLIP),
      ...(chip.chip ? [{ kind: 'box', x: chip.chip.x - 6, y: chip.chip.y - 4, w: chip.chip.w + 12, h: chip.chip.h + 8, color: C.amber }] : []),
    ]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 13 步：双击标题后变成输入框，字全选着 */
  'l0-title-edit': { fresh: true, viewport: VP, async run(page) {
    const { r } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V(), titles: { 20: 'CLIP文本编码' } }), 'L0', `{ enc: ${N(20)}, title: P.titleRect(20) }`);
    await page.doubleClick(r.title.x + r.title.w / 2, r.title.y + r.title.h / 2);
    await sleep(600);
    const inp = await rects(page, `(() => { const i = document.querySelector('input[data-testid=node-title-input]'); return { input: P.rect(i), selected: i ? (i.selectionEnd - i.selectionStart) : 0, value: i?.value }; })()`);
    if (!inp.input || inp.selected < 1) throw new Error('双击标题后没有出现全选的输入框：' + JSON.stringify(inp));
    await page.parkMouse(r.enc.x + 200, r.enc.y + 200);
    const clip = cropAround(r.enc, { pad: 120, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-title-edit', [{ kind: 'box', x: inp.input.x - 4, y: inp.input.y - 4, w: inp.input.w + 8, h: inp.input.h + 8, color: C.amber }]);
    await page.key('Escape'); await sleep(400);
    return png;
  } },


  /** 第 24 步：按钮点开后的「自动更新该值」小面板，「固定值」被标出 */
  'l0-seed-fixed': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    const m = await openSeedMenu(page);
    const fixed = await rects(page, seedRow('/^固定值/'));
    if (!fixed.row) throw new Error('面板里没有「固定值」：' + JSON.stringify(await page.call('overlays')));
    const clip = cropAround(union(m.ks, m.popper), { pad: 100, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-seed-fixed', [
      { kind: 'box', x: fixed.row.x - 2, y: fixed.row.y - 2, w: fixed.row.w + 4, h: fixed.row.h + 4, color: C.amber },
      pin(m.popper.x + m.popper.w + 26, fixed.row.y + fixed.row.h / 2, '①', C.amber),
    ]);
    await closeSeedMenu(page);
    const left = await page.call('overlays');
    if (left.length) throw new Error('面板没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 25 步：选了「固定值」之后，面板收起、种子仍是 42、按钮图标变成固定值的样子。
   *  原本就是固定值的话点「固定值」看不出变化，所以照学习者的路径走：先点「随机值」再点回「固定值」 */
  'l0-seed-fixed-done': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    for (const name of ['随机值', '固定值']) {
      const m = await openSeedMenu(page);
      const row = await rects(page, seedRow(`/^${name}/`));
      if (!row.row) throw new Error(`面板里没有「${name}」`);
      await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
      await sleep(700);
      await closeSeedMenu(page);
    }
    const after = await rects(page, `({ btn: ${valCtrl(31)}, ks: ${N(31)}, seed: ${W(31, 'seed')}, mode: ${seedMode()}, value: app.graph._nodes.find((n) => n.id == 31).widgets.find((w) => w.name === 'seed').value, popups: P.overlays().length })`);
    if (after.mode !== 'fixed' || after.value !== 42 || after.popups) throw new Error('选「固定值」后的状态不对：' + JSON.stringify(after));
    const left = await settle(page, after.ks.x - 250, after.ks.y + 420);
    if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
    const clip = cropAround(after.ks, { pad: 100, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'l0-seed-fixed-done', [{ kind: 'box', x: after.btn.x - 3, y: after.btn.y - 3, w: after.btn.w + 6, h: after.btn.h + 6, color: C.green }]);
  } },

  /** 第 35–39 步：点「运行」，进度条出来时截一张；跑完后目录里只有这一张时补目录列表，再把 PNG 拖回画布截一张 */
  'l0-running': { fresh: true, viewport: VP_WIDE, async run(page) {
    await assertQueueEmpty();
    await stage(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
    const run = await clickRun(page);
    console.log(`\n  提交方式：${run.via === 'button' ? '点「运行」按钮' : 'graphToPrompt + /prompt'}`);
    lastPage = page;
    // 等进度条走到一半左右再截：刚开头时那条蓝条只有几个像素宽
    await waitProgress(page, 0.45);
    await assertOneActiveTask(page);
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: P.nodeRect(31) }`);
    const running = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks), { pad: 90, minW: 900, minH: 600 }, VP_WIDE), 'l0-running');
    const entry = await waitHistory(run.before, 8 * 60 * 1000);
    const files = outputFiles(entry);
    console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
    const extra = {};
    extra['l0-png-restored'] = await restorePng(page, files[0]);
    const listing = readdirSync(L0_DIR, { withFileTypes: true }).filter((d) => d.isFile() && isL0(d.name)).map((d) => ({ name: d.name, ...statSync(join(L0_DIR, d.name)) })).sort((a, b) => a.name.localeCompare(b.name));
    if (listing.length === 1 && listing[0].name === files[0].filename) extra['l0-output-folder'] = await compose(page, dirListingHtml(listing), 1560);
    else console.log(`\n  目录里有 ${listing.length} 个 L0 文件（${listing.map((f) => f.name).join(', ')}），不是「一张 L0_00001_.png」的样子，跳过 l0-output-folder`);
    return { png: running, extra };
  } },

  'l0-seed-11': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-11', { prompts: PROMPTS.negative, ks: KS_SEED(11), prefix: 'Anima/L0' }); } },
  'l0-seed-88': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-88', { prompts: PROMPTS.negative, ks: KS_SEED(88), prefix: 'Anima/L0' }); } },
  'l0-seed-23': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-23', { prompts: PROMPTS.negative, ks: KS_SEED(23), prefix: 'Anima/L0' }); } },
  'l0-prompt-b': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-prompt-b', { prompts: { 20: [L0_PROMPT_B], 21: [L0_NEGATIVE] }, ks: KS_FINAL, prefix: 'Anima/L0' }, { extraId: 'l0-canvas-final', focus: [20, 33] }); } },

  /** 第 33 步：模板 A 的拆解图（拼页：提示词按组分段框出、标上组名）。课文里的提示词是一行（换行会改图），图上不写「两行 / 第一行 / 第二行」，只是排版分两排 */
  'l0-prompt-breakdown': { fresh: true, viewport: VP, async run(page) {
    return compose(page, promptBreakdownHtml(), 1680);
  } },

  /** 第 44 / 45 步：站点自己的实验记录本页面。要 dev / preview 在跑（SITE_URL_LOCAL，默认 127.0.0.1:4322） */
  'l0-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page);
    return captureLab(page, 'l0-lab-log');
  } },
  'l0-lab-log-rows': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page);
    await labFillRows(page);
    return captureLab(page, 'l0-lab-log-rows');
  } },

  // ---- 00-01 的步骤图（setup-*）：设置页、模板浏览、模板加载后的画布、真出图。辅助函数见下面「00-01 步骤图的辅助函数」----

  /** 第 2 步：点侧栏「设置」后弹出的设置页（占满窗口的对话框）。只打开 → 截 → Escape */
  'setup-settings-open': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    const png = await shot(page, s.dlg, 'setup-settings-open', [inputPin(s.input)]);
    await closeSettings(page);
    return png;
  } },

  /** 第 3 步：搜索框里输 Nodes 2.0 之后，只剩「现代节点设计（Nodes 2.0）」一项，开关还是关着的。
   *  作者机器上这个开关已经开着（它是服务端设置 Comfy.VueNodes.Enabled），所以关着的样子只在页面里用样式画，不点它、不写设置 */
  'setup-settings-search': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    await styleNodes2SwitchOff(page);
    await typeInDialogSearch(page, 'Nodes 2.0');
    await page.parkMouse(s.dlg.x + 80, s.dlg.y + s.dlg.height - 80);
    const r = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')), row: P.rect(document.querySelector('[data-setting-id="Comfy.VueNodes.Enabled"]')), sw: P.domRect(${JSON.stringify(NODES2_SWITCH)}), styled: !!document.getElementById('__shot_nodes2_off'), thumb: getComputedStyle(document.querySelector(${JSON.stringify(NODES2_SWITCH)})?.querySelector('span > span')).transform, text: document.querySelector('[role=dialog]').innerText.replace(/\\s+/g, ' ').slice(0, 200) })`);
    if (!r.styled || r.thumb !== 'none' || !/现代节点设计（Nodes 2\.0）/.test(r.text)) throw new Error('设置页搜索后的状态不对（开关在服务端仍是开着的，只是画成关着）：' + JSON.stringify(r));
    // 输了字之后搜索框变宽、顶到对话框左上角（标题那一行让位），编号放它的右边；开关紧挨着对话框右缘，编号放左边
    const clip = { x: s.dlg.x, y: s.dlg.y, width: s.dlg.width, height: Math.max(440, r.row.bottom - s.dlg.y + 90) };
    const png = await shot(page, clip, 'setup-settings-search', [pin(r.input.right + 24, r.input.y + r.input.h / 2, '①'), pinBeside(r.sw, '②', C.amber, 'left')]);
    await closeSettings(page);
    return png;
  } },

  /** 第 4 步：开关已打开（作者机器上的真实状态） */
  'setup-settings-nodes2': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    await typeInDialogSearch(page, 'Nodes 2.0');
    await page.parkMouse(s.dlg.x + 80, s.dlg.y + s.dlg.height - 80);
    const r = await rects(page, `({ styled: !!document.getElementById('__shot_nodes2_off'), row: P.rect(document.querySelector('[data-setting-id="Comfy.VueNodes.Enabled"]')), sw: P.domRect(${JSON.stringify(NODES2_SWITCH)}), state: document.querySelector(${JSON.stringify(NODES2_SWITCH)})?.getAttribute('data-state') })`);
    if (r.state !== 'checked' || r.styled) throw new Error('开关不是开着的（作者机器上应该开着）：' + JSON.stringify(r));
    const clip = { x: s.dlg.x, y: s.dlg.y, width: s.dlg.width, height: Math.max(440, r.row.bottom - s.dlg.y + 90) };
    const png = await shot(page, clip, 'setup-settings-nodes2', [pinBeside(r.sw, '①', C.green, 'left')]);
    await closeSettings(page);
    return png;
  } },

  /** 第 5 步：按 F5 之后的整屏。学习者这时看到的不是空画布（2026-11-29 票 08 冷跑实测）：第一次打开之后前端已把
   *  Comfy.TutorialCompleted 置真，再加载就走“恢复上次的标签页”，新的浏览器配置目录里没有存档，落回前端自带的工作流
   *  （十来个节点），右上角有一条“xx 缺失”的提示条，「运行」带警告图标，这些第 8 步的模板一加载就都不相干了。
   *  所以这张不走 fresh()（它会把标签页都关掉，拍出来是空画布）：自己重新打开页面，留着标签页和提示条；
   *  右侧面板按第一次打开的样子收起（样式藏掉，不写设置），小地图和任务队列浮层照别的图一样藏掉。
   *  自带工作流里各节点填的文件名、提示里缺的文件名是这台机器上次用过的值，学习者那里不一样。
   *  作者机器上模型齐全，自带工作流的加载器会退到已装的模型，什么都不缺、没有提示；学习者没有模型，加载器留着模板里的原名，才缺。
   *  所以和 setup-template / setup-missing 一样用 before 钩子把四个文件从下拉列表里拿掉（2026-11-29 实测：不拦时 30 秒内都没有提示条） */
  'setup-refreshed': { viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await closeWorkflowTabs(page);
    const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
    await page.navigate(`${COMFY}/`);
    if (!(await loaded)) throw new Error('重新打开页面 30 秒没有载入');
    await page.evaluate(`(${fnSource(P.waitApp)})()`, { retries: 3, timeoutMs: 20000 });
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; window.__shotDebug = ${DEBUG_LEVEL}; return true; })()`);
    const toastThere = `!![...document.querySelectorAll('[role=status]')].find((e) => /缺失/.test(e.innerText || '') && e.getBoundingClientRect().height > 0)`;
    let st;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      st = await rects(page, `({ nodes: app.graph._nodes.length, toast: ${toastThere}, run: (document.querySelector('button[data-testid=queue-button]')?.innerText || '').trim() })`);
      if (st.nodes >= 5 && st.toast) break;
    }
    if (st.nodes < 5 || !st.toast) throw new Error('重新打开后不是「自带的工作流 + 缺失提示」：' + JSON.stringify(st));
    await page.call('cleanUi', true);
    await page.call('rightPanel', false);
    await page.parkMouse(300, 950);
    await page.call('nextFrame');
    if (!(await page.evaluate(toastThere))) throw new Error('收拾界面的时候提示条没了');
    return page.capture(null, 'setup-refreshed');
  } },

  /** 第 6 步：点侧栏「模板」后整屏的模板浏览对话框 */
  'setup-template-browser': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const t = await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
    const png = await shot(page, t.dlg, 'setup-template-browser', [inputPin(t.input)]);
    await closeTemplates(page);
    return png;
  } },

  /** 第 7 步：搜索框里输 Anima 之后的结果，「Anima Base v1：文生图」被标出，混在里面的 Wan Animate 入镜 */
  'setup-template-search': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
    const r = await searchTemplates(page, 'Anima');
    await page.parkMouse(r.input.x + r.input.w - 40, r.input.y + r.input.h / 2);
    const clip = cropAround(union(r.input, r.wan, r.card), { pad: 50, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'setup-template-search', [
      inputPin(r.input),
      { kind: 'box', x: r.card.x - 4, y: r.card.y - 4, w: r.card.w + 8, h: r.card.h + 8, color: C.amber },
      pinBeside(r.card, '②', C.amber, 'right'),
    ]);
    await closeTemplates(page);
    return png;
  } },

  /** 第 8 步：第一次加载模板的样子（四个文件都还没下）：子图橙色、带「问题」角标，顶部提示「发现 N 个问题 · 查看详情」。
   *  本机模型齐全：before 钩子拦下 /object_info，把四个文件从加载器的下拉列表里拿掉，前端就按「没下」处理，文件名还是真的。不碰模型文件、不写设置 */
  'setup-template': { fresh: true, viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await stageTemplate(page, { keepToasts: true });
    const r = await templateRects(page);
    if (!r.toast || !/个问题/.test(r.toastText)) throw new Error('顶部没有「发现 N 个问题」的提示：' + JSON.stringify(r));
    if (!r.badge || r.missing.length !== 4) throw new Error('子图节点上没有「问题」角标，或子图里缺的文件不是四个：' + JSON.stringify(r));
    await page.parkMouse(700, 960);
    return shot(page, wholeCanvasClip(...VP), 'setup-template', [
      pinBeside(r.toast, '①', C.amber, 'left'),
      pinBeside(r.badge, '②', C.amber, 'right'),
    ]);
  } },

  /** 第 9 步：点提示里的「查看详情」之后，右侧面板的「问题」页列出缺的四个文件和各自该放的目录（同样是拦下模型列表复现的第一次加载） */
  'setup-missing': { fresh: true, viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await stageTemplate(page, { keepToasts: true, panel: true });
    const t0 = await templateRects(page);
    const b = await rects(page, `({ btn: P.center(P.byText(/^查看详情$/, document, 'button')) })`);
    if (!b.btn) throw new Error('顶部提示里没有「查看详情」按钮');
    await page.click(b.btn.x, b.btn.y);
    await sleep(900);
    const r = await rects(page, templateIssuePage);
    if (r.tabState !== 'active' || !t0.missing.every((f) => r.text.includes(f))) throw new Error(`点「查看详情」后「问题」页不对（标签 ${r.tabState}）：缺的 ${JSON.stringify(t0.missing)}；${r.text}`);
    // 0.46.4 起这一页每行有「下载」按钮（11-28 在 Desktop 里看到的没有，见 comfyui skill §6 第 19、22 条）；这一课不用它，只记不拦
    console.log(`\n  「问题」页：下载按钮 ${r.downloadButtons} 个，定位按钮 ${r.locateButtons} 个`);
    await page.parkMouse(700, 960);
    // 点了「查看详情」提示条就收起：还在就标 ①，不在就只标「问题」标签（课文「不对的话」说的就是这条路）
    const t1 = await templateRects(page);
    console.log(`\n  点「查看详情」后提示条${t1.toast ? '还在' : '已收起'}`);
    return shot(page, wholeCanvasClip(...VP), 'setup-missing', [...(t1.toast ? [pinBeside(t1.toast, '①', C.blue, 'left')] : []), pinBeside(r.tab, '②', C.blue, 'left')]);
  } },

  /** 第 10 步：两个官方仓库的文件列表拼页。上面三张是模型卡 split_files 下的三个子文件夹（三个模型文件各在一个里），
   *  第四张是 LoRA 仓库的根目录（模板子图里 turbo_lora 用的 anima-turbo-lora-v0.2 在那里，模型卡里没有它）；要下的那一行框出 */
  'setup-download-files': { viewport: [1400, 900], async run(page) {
    const panels = [];
    for (const loc of HF_FILES) panels.push({ ...loc, png: await shotHfFolder(page, loc) });
    return compose(page, hfFilesHtml(panels), 1320);
  } },

  /** 第 11 步：模型目录的目录树（画出来的示意图，不是截图） */
  'setup-model-dirs': { viewport: [1400, 900], async run(page) {
    return compose(page, modelDirsHtml(), 1320);
  } },

  /** 第 12 步：模型齐全时载入模板（等于按 R 重新扫描之后）：子图不是橙色、没有角标、没有提示 */
  'setup-models-found': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page);
    const r = await templateRects(page);
    if (r.toast || r.badge) throw new Error('模型齐全时还有提示 / 角标：' + JSON.stringify(r));
    await page.parkMouse(700, 960);
    return shot(page, wholeCanvasClip(...VP), 'setup-models-found', [{ kind: 'box', x: r.sub.x - 4, y: r.sub.y - 4, w: r.sub.w + 8, h: r.sub.h + 8, color: C.green }]);
  } },

  /** 第 13 步：子图上半部的 positive_prompt（模板自带的示例全文）与 negative_prompt */
  'setup-prompt-example': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const r = await rects(page, `({ pos: ${W(SUB, 'text')}, neg: ${W(SUB, 'text_1')}, value: P.widget(${SUB}, 'text') })`);
    if (!r.pos?.row || !r.neg?.row) throw new Error('子图上没找到 positive_prompt / negative_prompt 的文本框');
    if (r.value !== TPL_PROMPT) throw new Error('模板里的示例提示词和课文第 13 步的代码块不一致');
    await page.parkMouse(r.pos.row.x - 80, r.pos.row.y - 80);
    const clip = cropAround(union(r.pos.row, r.neg.row), { pad: 110, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-prompt-example', [pinBeside(r.pos.row, '①', C.blue, 'left'), pinBeside(r.neg.row, '②', C.blue, 'left')]);
  } },

  /** 第 14 步：点种子框右边的按钮，「自动更新该值」小面板弹出，「固定值」框出（下一步点它） */
  'setup-seed-menu': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const m = await openSeedMenu(page, SUB);
    const fixed = await rects(page, seedRow('/^固定值/'));
    const seed = await rects(page, `({ row: ${W(SUB, 'seed')}, value: P.widget(${SUB}, 'seed') })`);
    if (!fixed.row || seed.value !== TPL_SEED) throw new Error('面板里没有「固定值」或种子不是模板自带的：' + JSON.stringify({ fixed, seed }));
    const clip = cropAround(union(seed.row.row, m.popper), { pad: 110, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'setup-seed-menu', [
      pinBeside(seed.row.row, '①', C.blue, 'left'),
      pinBeside(m.btn, '②', C.blue, 'right'),
      { kind: 'box', x: fixed.row.x - 2, y: fixed.row.y - 2, w: fixed.row.w + 4, h: fixed.row.h + 4, color: C.amber },
      pin(m.popper.x + m.popper.w + 26, fixed.row.y + fixed.row.h / 2, '③', C.amber),
    ]);
    await closeSeedMenu(page);
    const left = await page.call('overlays');
    if (left.length) throw new Error('面板没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 15 步：选了「固定值」之后面板收起，种子仍是模板自带的数，按钮变成铅笔图标。
   *  模板里这个按钮原本是「随机值」，所以不用像 l0-seed-fixed-done 那样先切再切回 */
  'setup-seed-fixed': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    await selectSeedMode(page, SUB, '固定值');
    const after = await rects(page, `({ btn: ${valCtrl(SUB)}, sub: ${N(SUB)}, seed: ${W(SUB, 'seed')}, mode: ${seedMode(SUB, KS_IN_SUB)}, value: P.widget(${SUB}, 'seed'), popups: P.overlays().length })`);
    if (after.mode !== 'fixed' || after.value !== TPL_SEED || after.popups) throw new Error('选「固定值」后的状态不对：' + JSON.stringify(after));
    const left = await settle(page, after.sub.x - 260, after.sub.y + 420);
    if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
    const clip = cropAround(union(after.seed.row, after.btn), { pad: 170, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-seed-fixed', [{ kind: 'box', x: after.btn.x - 3, y: after.btn.y - 3, w: after.btn.w + 6, h: after.btn.h + 6, color: C.green }]);
  } },

  /** 第 16 步：分辨率选择器 的「宽高比」是 1:1 (Square)，百万像素 1.00，最下面一行 1024 × 1024 1.00 MP */
  'setup-resolution': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const r = await rects(page, `({ node: ${N(RES)}, ar: ${W(RES, 'aspect_ratio')}, pv: ${W(RES, 'preview')}, value: P.widget(${RES}, 'aspect_ratio'), text: (P.nodeEl(${RES})?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (!r.node || !r.ar?.row || !r.pv?.row) throw new Error('分辨率选择器 上没找到「宽高比」行：' + JSON.stringify(r));
    if (r.value !== '1:1 (Square)' || !/1:1 \(Square\)/.test(r.text)) throw new Error('宽高比不是 1:1 (Square)：' + JSON.stringify({ value: r.value, text: r.text }));
    await page.parkMouse(r.node.x - 80, r.node.y - 80);
    const clip = cropAround(r.node, { pad: 150, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-resolution', [pinBeside(r.ar.row, '①', C.blue, 'left'), pinBeside(r.pv.row, '②', C.blue, 'left')]);
  } },

  /** 第 17–20 步：走模板浏览加载（和学习者一样），种子按钮选成「固定值」，点「运行」，进度条出来时截一张；跑完后把产物拖回画布截一张，
   *  再按产物生成输出目录的文件列表。产物是 output/Anima_0000N_.png（前缀 Anima 没有斜杠，直接落在输出目录下），和课文那张逐字节比过之后删掉 */
  'setup-running': { fresh: true, viewport: VP, async run(page) {
    await assertQueueEmpty();
    await loadTemplateViaBrowser(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    await page.call('place', 0.7, [0, 130], [420, 150]);
    await page.call('nextFrame');
    await selectSeedMode(page, SUB, '固定值');
    // 面板收起后鼠标还停在附近会带出悬停提示，先在空白处点一下、挪开，再读状态
    const pre = await rects(page, `({ sub: ${N(SUB)} })`);
    await settle(page, pre.sub.x - 220, pre.sub.y + 560);
    const st = await rects(page, `({ mode: ${seedMode(SUB, KS_IN_SUB)}, seed: P.widget(${SUB}, 'seed'), prompt: P.widget(${SUB}, 'text'), ratio: P.widget(${RES}, 'aspect_ratio'), sub: ${N(SUB)}, run: P.domRect('button[data-testid=queue-button]'), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), popups: P.overlays().length })`);
    if (st.mode !== 'fixed' || st.seed !== TPL_SEED || st.prompt !== TPL_PROMPT || st.ratio !== '1:1 (Square)' || st.popups) throw new Error('出图前的状态不对：' + JSON.stringify({ ...st, prompt: st.prompt?.slice(0, 40) }));
    await settle(page, st.sub.x - 200, st.sub.y + 500);
    await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
    const run = await clickRun(page);
    console.log(`\n  提交方式：${run.via === 'button' ? '点「运行」按钮' : 'graphToPrompt + /prompt'}`);
    lastPage = page;
    await waitProgress(page, 0.45);
    await assertOneActiveTask(page);
    const running = await shot(page, cropAround(union(st.run, st.counter, st.sub), { pad: 80, minW: 900, minH: 600 }, VP), 'setup-running');
    const entry = await waitHistory(run.before, 8 * 60 * 1000);
    const files = outputFiles(entry);
    const file = files[0];
    console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
    const local = join(OUTPUT_DIR, ...(file.subfolder ? [file.subfolder.replace(/\\/g, '/')] : []), file.filename);
    const info = statSync(local);
    // 和课文里那张（figures-out/setup-first/，figures.py 用 9 节点 API 图出的）逐字节比像素
    const ref = readdirSync(join(ROOT, 'figures-out', 'setup-first')).filter((n) => /^setup-first_.*\.png$/.test(n)).sort()[0];
    const same = ref ? samePixels(join(ROOT, 'figures-out', 'setup-first', ref), local) : null;
    console.log(`\n  与课文那张（${ref || '没有 setup-first 源文件，没比'}）逐字节${same ? '相同' : '不同'}`);
    const extra = {};
    // 拖回画布用的副本：学习者第一次出的图叫 Anima_00001_.png，这台机器上序号早已往后排，所以复制到临时目录改成那个名字再拖
    const copy = dragCopy(local);
    try {
      extra['setup-png-restored'] = await dragPngBack(page, copy);
    } finally { rmSync(copy.dirWsl, { recursive: true, force: true }); }
    extra['setup-output-folder'] = await compose(page, listingHtml({
      title: '输出目录',
      intro: `保存图像 的文件名前缀是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima</code>（模板设好的，没有斜杠），所以图直接存进输出目录，文件名是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima_00001_.png</code>，再出一张序号加一。桌面版的输出目录默认在 <code style="font-family:Consolas,monospace;color:#ffd479;">%LOCALAPPDATA%\\Comfy-Desktop\\ComfyUI-Shared\\output\\</code>。`,
      crumbs: ['输出目录'],
      files: [{ name: 'Anima_00001_.png', size: info.size, mtimeMs: info.mtimeMs }],
    }), 1560);
    rmSync(local);
    console.log(`\n  产物 ${file.filename}（${(info.size / 1048576).toFixed(2)} MB）已删`);
    return { png: running, extra, same };
  } },

  // ================= 01-02 步骤图（手把手课文） =================
  // 起点是学习者照 01-01 存的 L0（l0All 的终值）。开头六张和「另存为」四张走真实路径：先把 L0.json 放进服务端的 workflows/（before 钩子 installL0，
  // 拍完 after 钩子删掉、核对列表），再像学习者一样点侧栏「工作流」、在标签页上点右键「另存为」、从模板浏览进子图、点面包屑退出来、关标签页时「仍然关闭」。
  // 静态画面用 l1Stage 摆；拖成输入口的两张用 CDP 真拖（drag 的 hook 在松手前截图）；整幅画布用 2800 宽的视口、scale 0.9（L1 有 2800 宽）。
  // 五张真出图（Turbo、Full、2:3、强度 0.8 / 0.7）走 Run 栏「运行」，产物 output/Anima/L1_0000N_.png，拍完删；Turbo / Full / 2:3 和参照逐字节比。

  /** 第 1 步：从模板浏览加载后的整幅画布（子图、分辨率选择器、保存图像、便签各框出） */
  'l1-template-loaded': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
    await page.call('deselect');
    await page.parkMouse(700, 960);
    await page.call('nextFrame');
    const r = await rects(page, `({ sub: ${N(SUB)}, res: ${N(RES)}, save: P.nodeRect('46'), note: P.nodeRect('48'), tab: P.tabRect('${TPL_TAB}') })`);
    if (!r.sub || !r.res || !r.save || !r.note || !r.tab) throw new Error('模板加载后画布上不是四样东西：' + JSON.stringify(r));
    const box = (b, color) => ({ kind: 'box', x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8, color });
    return shot(page, innerClip(fitRect, VP), 'l1-template-loaded', [
      box(r.sub, C.blue), pinBeside(r.sub, '①', C.blue, 'right'),
      box(r.res, C.green), pin(r.res.x - 18, r.res.y - 18, '②', C.green),
      box(r.save, C.amber), pinBeside(r.save, '③', C.amber, 'right'),
      box(r.note, C.pink), pin(r.note.x - 18, r.note.y - 18, '④', C.pink),
      { kind: 'box', x: r.tab.x - 4, y: -1, w: r.tab.w + 8, h: 40, color: C.green },
    ]);
  } },

  /** 第 2 步：点子图底部的「进入子图」之后：子图内部 17 个节点、五个组，顶栏多出面包屑（真实点击） */
  'l1-subgraph-inside': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    // 按 17 个节点和五个组取景；左右两端负 id 的输入 / 输出节点离得很远（线伸出画面），不算进包围盒
    const r = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    const c = await rects(page, `({ crumb: P.rect(document.querySelector('[data-testid=subgraph-breadcrumb]')), root: P.domRect('[data-testid=subgraph-breadcrumb-item-root]'), groups: (app.extensionManager.workflow.activeSubgraph?.groups || []).map(g => g.title), nodes: app.extensionManager.workflow.activeSubgraph?._nodes.length })`);
    if (c.nodes !== 17 || c.groups.length !== 5 || !c.root) throw new Error('子图内部不对：' + JSON.stringify(c));
    console.log(`\n  子图里的五个组：${c.groups.join(' / ')}`);
    return shot(page, innerClip(r), 'l1-subgraph-inside', [pin(c.crumb.x - 18, c.crumb.y + c.crumb.h / 2 - 18, '①', C.blue)]);
  } },

  /** 第 3 步：同一张里，上一课搭的 8 个节点各标编号 */
  'l1-subgraph-l0-nodes': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    // 子图里的节点 id（官方模板 JSON）：UNet加载器 78、加载CLIP 71、加载VAE 72、CLIP Text Encode (Positive) 77、(Negative) 75、空Latent图像 74、K采样器 76、VAE解码 73
    const r = await rects(page, `([78, 71, 72, 77, 75, 74, 76, 73].map((id) => P.nodeRect(String(id))))`);
    if (r.some((b) => !b)) throw new Error('子图里没找齐上一课的 8 个节点：' + JSON.stringify(r));
    return shot(page, innerClip(fitRect), 'l1-subgraph-l0-nodes', r.map((b, i) => pin(b.x - 16, b.y - 16, '①②③④⑤⑥⑦⑧'[i], C.green)));
  } },

  /** 第 4 步：点面包屑第一段「image_anima_base_v1」之后回到外层（真实点击） */
  'l1-back-outer': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await clickBreadcrumbRoot(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
    await page.call('deselect');
    await page.parkMouse(700, 960);
    await page.call('nextFrame');
    const st = await rects(page, `({ sub: app.extensionManager.workflow.isSubgraphActive, nodes: app.graph._nodes.length, crumb: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width })`);
    if (st.sub || st.nodes !== 4 || st.crumb) throw new Error('点面包屑后没回到外层：' + JSON.stringify(st));
    return shot(page, innerClip(fitRect, VP), 'l1-back-outer');
  } },

  /** 第 5 步：点模板标签页的 × 之后弹出的「保存更改？」对话框（载入时自动适配视图就算改过，所以一定会问） */
  'l1-close-dialog': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    const d = await closeTabForDialog(page, TPL_TAB);
    await page.parkMouse(800, 900);
    await page.call('nextFrame');
    return shot(page, cropAround(d.dlg, { pad: 160 }, VP), 'l1-close-dialog', [pinBeside(d.keep, '①', C.blue, 'left')]);
  } },

  /** 第 6 步：点「仍然关闭」之后，模板标签页没了，L0 的标签页还在 */
  'l1-tab-closed': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    const d = await closeTabForDialog(page, TPL_TAB);
    await page.click(d.keep.x + d.keep.w / 2, d.keep.y + d.keep.h / 2);
    await sleep(1200);
    await page.parkMouse(800, 600);
    const r = await rects(page, `({ tabs: P.tabs(), l0: P.tabRect('L0'), tpl: P.tabRect('${TPL_TAB}'), ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (r.tpl || !r.l0 || r.ov.length) throw new Error('关掉模板标签页后的状态不对：' + JSON.stringify(r));
    console.log(`\n  关掉后的标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: 260 }, 'l1-tab-closed', [{ kind: 'box', x: r.l0.x - 4, y: -1, w: r.l0.w + 8, h: 40, color: C.green }]);
  } },

  /** 第 7 步：点侧栏「工作流」，再点列表里的 L0（真实点击）：面板留着，L0 那一行框出，画布是上一课的 9 个节点 */
  'l1-open-l0': { fresh: true, viewport: VP_WIDE, before: installL0, after: removeL0, async run(page) {
    // 右侧面板先收起（tidy），再开侧栏「工作流」：面板开着时再收右侧面板会连带把侧栏面板藏掉
    await tidy(page);
    await openWorkflowPanel(page);
    await clickWorkflowRow(page, 'L0');
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow('L0'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length }; })()`);
    if (!/L0\.json$/.test(r.active || '') || r.nodes !== 9 || !r.row || !r.panel?.w) throw new Error('点列表里的 L0 后画布不是上一课的 9 个节点：' + JSON.stringify(r));
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    // 从顶栏起到最下面的节点，右边到 保存图像（侧栏面板占满整个高度，只截到画布的下缘）
    return shot(page, { x: 0, y: 0, width: Math.min(VP_WIDE[0], Math.ceil(r.all.x + r.all.w + 60)), height: Math.ceil(r.all.y + r.all.h + 60) }, 'l1-open-l0', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 8 步：在 L0 标签页上点右键弹出的菜单，「另存为」框出（Ctrl+S 在存过的工作流上是直接覆盖保存，不弹对话框） */
  'l1-save-as-menu': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    const m = await openTabMenu(page, 'L0');
    await page.parkMouse(m.tab.x + m.tab.w + 200, 60);
    await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: 640, height: Math.ceil(m.menu.y + m.menu.h + 30) }, 'l1-save-as-menu', [
      { kind: 'box', x: m.tab.x - 4, y: -1, w: m.tab.w + 8, h: 40, color: C.blue },
      { kind: 'box', x: m.item.x + 2, y: m.item.y + 2, w: m.item.w - 4, h: m.item.h - 4, color: C.amber },
      pinBeside(m.item, '①', C.amber, 'right'),
    ]);
  } },

  /** 第 9 步：点「另存为」后弹出的「保存工作流」对话框，输入框预填 L0 且全选（只打开 → 截 → Escape） */
  'l1-save-dialog-l0': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await openTabMenu(page, 'L0');
    await clickMenuItem(page, '^另存为$');
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('点「另存为」后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(800, 900);
    await page.call('wait', 500);
    const r = await rects(page, `(() => { const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)), value: i?.value, selected: i ? (i.selectionEnd - i.selectionStart) : 0 }; })()`);
    if (!r.input || !r.ok || r.value !== 'L0' || r.selected < 2) throw new Error('另存为的对话框不对：' + JSON.stringify(r));
    const png = await shot(page, cropAround(r.dlg, { pad: 160 }, VP), 'l1-save-dialog-l0', [pin(r.input.right - 24, r.input.y + r.input.h / 2, '①'), pin(r.ok.right - 24, r.ok.y + r.ok.h / 2, '②')]);
    await page.key('Escape');
    await sleep(700);
    await page.parkMouse(800, 600);
    const left = (await page.call('overlays')).filter((o) => o.text !== 'L0');
    if (left.length) throw new Error('Escape 后弹层没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 10 步：输入 L1 回车之后多出一个叫 L1 的标签页，L0 的还在；侧栏「工作流」里两个都在（真实的另存为，会写服务端 workflows/L1.json，拍完由 after 钩子删） */
  'l1-tab-l1': { fresh: true, viewport: VP_WIDE, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await openTabMenu(page, 'L0');
    await clickMenuItem(page, '^另存为$');
    if (!(await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000))) throw new Error('没有保存对话框');
    await page.parkMouse(800, 900);
    await page.insertText('L1');
    await sleep(300);
    const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    if (value !== 'L1') throw new Error(`输入框里是「${value}」，不是 L1`);
    await page.key('Enter');
    await sleep(1500);
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), l0: P.tabRect('L0'), l1: P.tabRect('L1'), rowL0: P.workflowRow('L0'), rowL1: P.workflowRow('L1'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L1\.json$/.test(r.active || '') || r.nodes !== 9 || !r.l0 || !r.l1 || !r.rowL0 || !r.rowL1 || !r.panel?.w || r.ov.length) throw new Error('另存为 L1 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L1.json')) throw new Error('另存为后服务端 workflows/ 里没有 L1.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL1.y + r.rowL1.h + 40) }, 'l1-tab-l1', [
      { kind: 'box', x: r.l1.x - 4, y: -1, w: r.l1.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL0.x + 2, y: r.rowL0.y + 2, w: r.rowL0.w - 4, h: r.rowL0.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.green },
    ]);
  } },

  /** 第 11 步：保存图像 的文件名前缀改成 Anima/L1（L0 的布局，还没挪节点） */
  'l1-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L1' }), 'L1', `{ save: ${N(33)}, prefix: ${W(33, 'filename_prefix')} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l1-filename-prefix', [...rowPin(r.prefix, '①', C.green)]);
  } },

  /** 第 12 步：按住 Ctrl 依次点 K采样器、VAE解码、保存图像 的标题栏，三个一起选中（真实的点击：空白处左键拖动是挪画布，框选不出来） */
  'l1-select-sampler': { fresh: true, viewport: VP_WIDE, async run(page) {
    await page.call('load', l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L1' }), 'L1');
    await hideOverlays(page);
    await page.call('rightPanel', false);
    await page.call('place', 1, ...ANCHOR);
    await page.call('deselect');
    await page.call('nextFrame');
    const t = await rects(page, `({ ks: P.titleRect(31), dec: P.titleRect(32), save: P.titleRect(33) })`);
    await page.click(t.ks.x + t.ks.w / 2, t.ks.y + t.ks.h / 2);
    await sleep(300);
    for (const [id, r0] of [[32, t.dec], [33, t.save]]) {
      // 选中之后节点会多一圈选中框，位置可能挪一两像素：每次点之前重新读标题的位置
      const r = await rects(page, `P.titleRect(${id})`) || r0;
      await page.mouse('mouseMoved', r.x + r.w / 2, r.y + r.h / 2);
      await page.mouse('mousePressed', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 1, clickCount: 1, modifiers: 2 });
      await sleep(40);
      await page.mouse('mouseReleased', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 0, clickCount: 1, modifiers: 2 });
      await sleep(300);
    }
    await page.parkMouse(1200, 900);
    await page.call('nextFrame');
    const sel = await page.evaluate(`JSON.stringify(Object.keys(app.canvas.selected_nodes || {}).map(Number).sort((a, b) => a - b))`);
    if (JSON.stringify(JSON.parse(sel)) !== JSON.stringify([31, 32, 33])) throw new Error(`Ctrl 点完选中的是 ${sel}，不是 31 / 32 / 33`);
    const r = await rects(page, `({ ks: ${N(31)}, dec: ${N(32)}, save: ${N(33)} })`);
    return shot(page, canvasClip(union(r.ks, r.dec, r.save)), 'l1-select-sampler', [
      pin(r.ks.x - 16, r.ks.y - 16, '①', C.blue), pin(r.dec.x - 16, r.dec.y - 16, '②', C.blue), pin(r.save.x - 16, r.save.y - 16, '③', C.blue),
    ]);
  } },

  /** 第 13 步：按住 K采样器 的标题栏往右拖之后，中间空出两个节点宽的地方 */
  'l1-canvas-room': { fresh: true, viewport: VP_L1, async run(page) {
    const wf = l1Stage({ upTo: null, moved: true });
    const r = await l1Canvas(page, wf, 'L1', `{ save: ${N(33)}, latent: ${N(30)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-room', [label(r.latent.right + 260, r.latent.y + 40, '空出来的两列，后面放 LoRA、整数、浮点数、布尔值 和三个 切换', C.blue)]);
  } },

  /** 第 14 步：刚加上的 分辨率选择器（三栏，倍数藏着），右边 空Latent图像 */
  'l1-resolution-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [], rsAdvanced: false, rsMultiple: 8 });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.rs)}, ar: ${W(L1_ID.rs, 'aspect_ratio')}, pv: ${W(L1_ID.rs, 'megapixels')}, preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]'), adv: P.domRect('[data-node-id="${L1_ID.rs}"] [data-testid=advanced-inputs-button]'), wo: ${S(`${L1_ID.rs}-out-0`)}, ho: ${S(`${L1_ID.rs}-out-1`)}, latent: ${N(30)} })`, { anchor: A_RS });
    const text = await page.evaluate(`document.querySelector('[data-node-id="${L1_ID.rs}"]').innerText.replace(/\\s+/g, ' ')`);
    if (!/1024 × 1024 1\.00 MP/.test(text) || /倍数/.test(text)) throw new Error('刚加上的分辨率选择器不对：' + text);
    const col = await slotColors(page, ['40-out-0', '40-out-1']);
    return shot(page, clip, 'l1-resolution-added', [
      ...rowPin(r.ar, '①'), ...rowPin(r.pv, '②'),
      { kind: 'box', x: r.preview.x - 2, y: r.preview.y - 2, w: r.preview.w + 4, h: r.preview.h + 4, color: C.blue }, pinBeside(r.preview, '③', C.blue, 'left'),
      pinNear(r.wo, -14, '④', col['40-out-0']), pinNear(r.ho, 14, '⑤', col['40-out-1']),
    ]);
  } },

  /** 第 15 步：点了「显示高级输入」之后多出一栏「倍数」，改成 16（官方模板的值） */
  'l1-resolution-multiple': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.rs)}, mult: ${W(L1_ID.rs, 'multiple')}, preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]'), adv: P.domRect('[data-node-id="${L1_ID.rs}"] [data-testid=advanced-inputs-button]') })`, { anchor: A_RS });
    const text = await page.evaluate(`document.querySelector('[data-node-id="${L1_ID.rs}"]').innerText.replace(/\\s+/g, ' ')`);
    if (!/倍数/.test(text) || !/隐藏高级输入/.test(text) || !/1024 × 1024 1\.00 MP/.test(text)) throw new Error('显示高级输入之后的样子不对：' + text);
    return shot(page, clip, 'l1-resolution-multiple', [...rowPin(r.mult, '①', C.green), pinBeside(r.adv, '②', C.blue, 'right')]);
  } },

  /** 第 16 步：从「宽度」圆点拖到 空Latent图像 的「宽度」数字框上，停住时那一行左边亮起黄色圆点（真实拖动的中途截图）；松手后另存 l1-width-input */
  'l1-width-dragging': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ rs: ${N(L1_ID.rs)}, latent: ${N(30)}, wo: ${S(`${L1_ID.rs}-out-0`)}, w: ${W(30, 'width')} })`, { anchor: A_RS });
    let dragging = null;
    const clipW = { x: Math.min(clip.x, r.rs.x - 40), width: 0, y: clip.y, height: clip.height };
    clipW.width = Math.max(clip.width, r.latent.right + 40 - clipW.x);
    const during = await page.drag({ x: r.wo.x + 3, y: r.wo.y + 3 }, { x: r.w.ctrl.x + r.w.ctrl.w / 2, y: r.w.ctrl.y + r.w.ctrl.h / 2 }, {
      steps: 14, hold: 600,
      hook: async () => {
        const dot = await rects(page, `({ dot: P.slotRect('30', '30-in-0'), links: app.graph.links.size })`);
        if (!dot.dot || dot.dot.w < 4 || dot.links !== 9) throw new Error('拖动中宽度那一行左边没有亮起圆点：' + JSON.stringify(dot));
        dragging = await shot(page, clipW, 'l1-width-dragging', [dotPin(r.wo, '①', await page.call('slotColor', '40-out-0')), { kind: 'box', x: r.w.row.x - 2, y: r.w.row.y - 2, w: r.w.row.w + 4, h: r.w.row.h + 4, color: C.amber }, pinBeside(r.w.row, '②', C.amber, 'right')]);
      },
    });
    const links = await page.evaluate(`app.graph.links.size`);
    if (links !== 10) throw new Error(`松手后连线数是 ${links}，不是 10`);
    const after = await rects(page, `({ row: P.rect(P.nodeEl(30)?.querySelector('[data-widget-name="width"]')), inn: ${S('30-in-0')}, value: P.nodeEl(30)?.querySelector('[data-widget-name="width"] input')?.value ?? null })`);
    if (after.value !== null) throw new Error('松手后宽度还能填数字：' + JSON.stringify(after));
    await page.parkMouse(r.latent.x + 200, r.latent.bottom + 80);
    await page.call('nextFrame');
    const extra = { 'l1-width-input': await shot(page, clipW, 'l1-width-input', [dotPin(after.inn, '①', await page.call('slotColor', '30-in-0'), 'left')]) };
    return { png: dragging, extra };
  } },

  /** 第 17 步：高度也拖成输入口之后，两条线从 分辨率选择器 过来 */
  'l1-height-input': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `{ latent: ${N(30)}, rs: ${N(L1_ID.rs)} }`, { anchor: A_RS });
    return shot(page, clip, 'l1-height-input');
  } },

  /** 画幅选择器段末的整幅画布 */
  'l1-canvas-resolution': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'rs', links: [10, 11] }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-resolution');
  } },

  /** 第 18 步：刚加上的 LoRA加载器，LoRA名称 已选 Turbo LoRA，模型强度 1.00 */
  'l1-lora-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'lora', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.lora)}, name: ${W(L1_ID.lora, 'lora_name')}, str: ${W(L1_ID.lora, 'strength_model')}, mi: ${S(`${L1_ID.lora}-in-0`)}, mo: ${S(`${L1_ID.lora}-out-0`)} })`, { anchor: A_LORA });
    return shot(page, clip, 'l1-lora-added', [...rowPin(r.name, '①'), ...rowPin(r.str, '②'), dotPin(r.mi, '③', await page.call('slotColor', '41-in-0'), 'left'), dotPin(r.mo, '④', await page.call('slotColor', '41-out-0'))]);
  } },

  /** 第 19 步：刚加上的 切换：左边「为假时」「为真时」两个圆点，中间一个关着的「切换」开关，右边「输出」 */
  'l1-switch-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'sw1', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.sw1)}, sw: P.domRect('[data-node-id="${L1_ID.sw1}"] button[role=switch]'), f: ${S(`${L1_ID.sw1}-in-0`)}, t: ${S(`${L1_ID.sw1}-in-1`)}, o: ${S(`${L1_ID.sw1}-out-0`)} })`, { anchor: [[1140, 10], [560, 200]] });
    if (!r.sw || !r.f || !r.t || !r.o) throw new Error('刚加上的切换不是「两个圆点 + 一个开关」：' + JSON.stringify(r));
    return shot(page, clip, 'l1-switch-added', [pinNear(r.f, -14, '①', C.blue, 'left'), pinNear(r.t, 14, '②', C.blue, 'left'), { kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.amber }, pinBeside(r.sw, '③', C.amber, 'right'), dotPin(r.o, '④', C.blue)]);
  } },

  /** 第 20–23 步：模型开关的四条线 */
  'l1-link-model-false': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShot(page, 'l1-link-model-false', '10-out-0', `${L1_ID.sw1}-in-0`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12] }), { anchor: [[-40, -20], [120, 150]], vw: VP_WIDE });
  } },
  'l1-link-model-lora': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-model-lora', '10-out-0', `${L1_ID.lora}-in-0`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13] }), { anchor: [[-40, -20], [100, 150]] });
  } },
  'l1-link-lora-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-lora-true', `${L1_ID.lora}-out-0`, `${L1_ID.sw1}-in-1`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14] }), { anchor: A_LORA });
  } },
  /** 第 23 步：切换 的「输出」连到 K采样器 的「模型」，原来 UNet加载器 直连的那条自动被替换 */
  'l1-link-switch-model': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-model', `${L1_ID.sw1}-out-0`, '31-in-0', 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14, 15] }), { anchor: [[1140, 20], [200, 200]] });
  } },

  /** 模型开关段末的整幅画布 */
  'l1-canvas-model-switch': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14, 15] }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-model-switch');
  } },

  /** 第 24–27 步：四个数字节点放下、填好值 */
  'l1-int-30': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'i30' }), 'L1', `({ node: ${N(L1_ID.i30)}, v: ${W(L1_ID.i30, 'value')}, o: ${S(`${L1_ID.i30}-out-0`)}, ctrl: P.domRect('[data-node-id="${L1_ID.i30}"] button[data-testid=value-control]') })`, { anchor: [[820, 150], [300, 300]] });
    return shot(page, clip, 'l1-int-30', [...rowPin(r.v, '①'), abovePin(r.ctrl, '③', C.blue), dotPin(r.o, '②', await page.call('slotColor', '43-out-0'))]);
  } },
  'l1-int-8': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-int-8', l1Stage({ upTo: 'i8' }), [L1_ID.i30, L1_ID.i8], { anchor: [[820, 150], [300, 300]] });
  } },
  'l1-float-4': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'f4' }), 'L1', `({ node: ${N(L1_ID.f4)}, v: ${W(L1_ID.f4, 'value')}, o: ${S(`${L1_ID.f4}-out-0`)}, i8: ${N(L1_ID.i8)} })`, { anchor: [[820, 270], [300, 150]] });
    return shot(page, clip, 'l1-float-4', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '45-out-0'))]);
  } },
  'l1-float-1': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-float-1', l1Stage({ upTo: 'f1' }), [L1_ID.f4, L1_ID.f1], { anchor: [[820, 390], [300, 250]] });
  } },
  /** 第 28、29 步：第二个、第三个 切换放下 */
  'l1-switch-int-added': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-switch-int-added', l1Stage({ upTo: 'sw2' }), [L1_ID.i30, L1_ID.i8, L1_ID.sw2, 31], { anchor: A_NUM, pad: 60 });
  } },
  'l1-switch-float-added': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-switch-float-added', l1Stage({ upTo: 'sw3' }), [L1_ID.i30, L1_ID.i8, L1_ID.f4, L1_ID.f1, L1_ID.sw2, L1_ID.sw3], { anchor: A_NUM, pad: 60 });
  } },

  /** 第 30–35 步：步数与 cfg 的六条线 */
  'l1-link-30-false': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-30-false', `${L1_ID.i30}-out-0`, `${L1_ID.sw2}-in-0`, 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(16) }), { anchor: A_NUM });
  } },
  'l1-link-8-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-8-true', `${L1_ID.i8}-out-0`, `${L1_ID.sw2}-in-1`, 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(17) }), { anchor: A_NUM });
  } },
  'l1-link-switch-steps': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-steps', `${L1_ID.sw2}-out-0`, '31-in-5', 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(18) }), { anchor: A_NUM });
  } },
  'l1-link-4-false': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-4-false', `${L1_ID.f4}-out-0`, `${L1_ID.sw3}-in-0`, 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(19) }), { anchor: A_NUM });
  } },
  'l1-link-1-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-1-true', `${L1_ID.f1}-out-0`, `${L1_ID.sw3}-in-1`, 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(20) }), { anchor: A_NUM });
  } },
  'l1-link-switch-cfg': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-cfg', `${L1_ID.sw3}-out-0`, '31-in-6', 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(21) }), { anchor: A_NUM });
  } },

  /** 步数与 CFG 段末的整幅画布 */
  'l1-canvas-steps-cfg': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'sw3' }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-steps-cfg');
  } },

  /** 第 36 步：刚加上的 布尔值：一栏「值」、一个关着的开关、右边输出圆点 */
  'l1-bool-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'bool', links: l1LinksUpto(15) }), 'L1', `({ node: ${N(L1_ID.bool)}, sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]'), o: ${S(`${L1_ID.bool}-out-0`)}, sw3: ${N(L1_ID.sw3)} })`, { anchor: A_BOOL, pad: 60 });
    return shot(page, clip, 'l1-bool-added', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pinBeside(r.sw, '①', C.blue, 'right'), dotPin(r.o, '②', await page.call('slotColor', '49-out-0'))]);
  } },

  /** 第 37–39 步：布尔值 的线拖到三个 切换 的「切换」开关上，开关变成输入圆点（和第 16 步同一个办法） */
  'l1-link-bool-1': { fresh: true, viewport: VP_WIDE, async run(page) {
    const links = l1LinksUpto(22);
    return linkShot(page, 'l1-link-bool-1', `${L1_ID.bool}-out-0`, `${L1_ID.sw1}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool', links }), { anchor: [[820, 30], [160, 110]], vw: VP_WIDE });
  } },
  'l1-link-bool-2': { fresh: true, viewport: VP, async run(page) {
    const links = l1LinksUpto(23);
    return linkShot(page, 'l1-link-bool-2', `${L1_ID.bool}-out-0`, `${L1_ID.sw2}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool', links }), { anchor: [[820, 160], [160, 110]] });
  } },
  'l1-link-bool-3': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-bool-3', `${L1_ID.bool}-out-0`, `${L1_ID.sw3}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool' }), { anchor: [[820, 390], [160, 110]] });
  } },

  /** 总开关段末的整幅画布（L1 搭完的样子） */
  'l1-canvas-all': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'bool' }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-all');
  } },

  /** 第 40 步：点一下 布尔值 的开关（真实点击），开关变成开着的样子 */
  'l1-turbo-on': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-on', false);
  } },
  /** 第 41 步：出图前看一眼：Positive / Negative 的提示词、K采样器 的种子 42 和「固定值」，布尔值 开着 */
  'l1-prompts-check': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'bool', bool: true }), 'L1', `{ save: ${N(33)}, ks: ${N(31)}, bool: ${N(L1_ID.bool)} }`);
    const st = await rects(page, `JSON.stringify({ seed: P.widget(31, 'seed'), mode: P.widget(31, 'control_after_generate'), bool: P.widget(${L1_ID.bool}, 'value'), pos: String(P.widget(20, 'text')).slice(0, 20), neg: P.widget(21, 'text') })`);
    const s = JSON.parse(st);
    if (s.seed !== 42 || s.mode !== 'fixed' || s.bool !== true || !s.pos.startsWith('masterpiece') || s.neg !== L0_NEGATIVE) throw new Error('出图前的状态不对：' + st);
    return shot(page, l1Clip(r), 'l1-prompts-check', [dotPin(r.bool, '①', await page.call('slotColor', '49-out-0'))]);
  } },
  /** 第 42–43 步：点「运行」真出图（Turbo：8 步），进度条出来时截一张；跑完把产物存成 l1-turbo-result，和参照逐字节比 */
  'l1-running-turbo': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-running-turbo', { bool: true }, { resultId: 'l1-turbo-result', ref: join(REFS_DIR, 'turbo.png') });
  } },
  /** 第 45 步：再点一下开关，关上 */
  'l1-turbo-off': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-off', true);
  } },
  /** 第 46–47 步：关 Turbo 点「运行」（30 步），产物存成 l1-full-result */
  'l1-running-full': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-running-full', { bool: false }, { resultId: 'l1-full-result', ref: join(REFS_DIR, 'full.png'), minProgress: 0.45 });
  } },

  /** 第 49 步：搭完再开模板进子图，还是 17 个节点、五个组 */
  'l1-subgraph-again': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    const n = await page.evaluate(`app.extensionManager.workflow.activeSubgraph?._nodes.length`);
    if (n !== 17) throw new Error(`子图里是 ${n} 个节点`);
    return shot(page, innerClip(fitRect), 'l1-subgraph-again');
  } },
  /** 第 50 步：子图里 Settings (Full)、Settings (Turbo LoRA) 两组和三个 切换、布尔值，每个节点的值都标了出来 */
  'l1-subgraph-settings': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    // 官方模板里这一带的图坐标：x 1240–1910、y 50–1010；scale 1 放进 1100 高的视口
    await page.call('place', 0.98, [1240, 50], [160, 80]);
    await page.call('deselect');
    await page.parkMouse(2600, 1050);
    await page.call('nextFrame');
    // 子图里这一带的节点 id（官方模板 JSON）：Int (Steps) 79、Float (CFG) 86、Int (Steps) 81、Float (CFG) 88、LoRA 83、切换 84 / 85 / 87、布尔值 89
    const r = await rects(page, `({ i30: P.nodeRect('79'), f4: P.nodeRect('86'), i8: P.nodeRect('81'), f1: P.nodeRect('88'), lora: P.nodeRect('83'), sw1: P.nodeRect('84'), sw2: P.nodeRect('85'), sw3: P.nodeRect('87'), bool: P.nodeRect('89'), vals: [P.widget('79', 'value'), P.widget('86', 'value'), P.widget('81', 'value'), P.widget('88', 'value'), P.widget('83', 'strength_model'), P.widget('83', 'lora_name'), P.widget('89', 'value')] })`);
    if (Object.values(r).slice(0, 9).some((v) => v == null) || JSON.stringify(r.vals) !== JSON.stringify([30, 4, 8, 1, 1, TURBO_LORA, false])) throw new Error('子图里 Settings 两组的值不对：' + JSON.stringify(r.vals));
    const clip = cropAround(union(r.i30, r.f4, r.i8, r.f1, r.lora, r.sw1, r.sw2, r.sw3, r.bool), { pad: 50, minW: 900, minH: 600 }, VP_L1);
    return shot(page, clip, 'l1-subgraph-settings', [
      pin(r.i30.x - 16, r.i30.y - 16, '①', C.green), pin(r.f4.x - 16, r.f4.y - 16, '②', C.green), pin(r.i8.x - 16, r.i8.y - 16, '③', C.green), pin(r.f1.x - 16, r.f1.y - 16, '④', C.green),
      pin(r.lora.x - 16, r.lora.y - 16, '⑤', C.blue), pin(r.sw1.x - 16, r.sw1.y - 16, '⑥', C.amber), pin(r.sw2.x - 16, r.sw2.y - 16, '⑥', C.amber), pin(r.sw3.x - 16, r.sw3.y - 16, '⑥', C.amber),
      pin(r.bool.x - 16, r.bool.y - 16, '⑦', C.pink),
    ]);
  } },

  /** 第 51 步：练习前把 布尔值 的开关重新打开 */
  'l1-turbo-on-practice': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-on-practice', false);
  } },
  /** 第 52 步：宽高比选 2:3 (Portrait Photo)、点「运行」：分辨率选择器 显示 832 × 1248，保存图像 里是一张竖图（两张近景左右拼）；
   *  产物和 figures.py 出的 l1-ratio-2-3 逐字节比 */
  'l1-ratio-2-3-result': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-ratio-2-3-result', { bool: true, ratio: '2:3 (Portrait Photo)' }, {
      resultId: null, progressId: null, ref: join(ROOT, 'figures-out', 'l1-ratio-2-3', 'l1-ratio-2-3_00001_.png'),
      after: async () => {
        await page.call('place', 0.9, [-400, 40], [160, 90]);
        await page.call('cleanUi'); await page.call('deselect'); await page.call('nextFrame');
        await page.parkMouse(1400, 1000);
        const rs = await rects(page, `({ node: ${N(L1_ID.rs)}, text: document.querySelector('[data-node-id="${L1_ID.rs}"]')?.innerText.replace(/\\s+/g, ' '), preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]') })`);
        if (!rs.node || !rs.preview || !/832 × 1248/.test(rs.text)) throw new Error('宽高比 2:3 之后分辨率选择器没显示 832 × 1248：' + JSON.stringify(rs));
        console.log(`\n  分辨率选择器：${rs.text}`);
        const left = await shot(page, cropAround(rs.node, { pad: 70, minW: 520, minH: 600 }, VP_L1), 'l1-ratio-2-3-result', [{ kind: 'box', x: rs.preview.x - 2, y: rs.preview.y - 2, w: rs.preview.w + 4, h: rs.preview.h + 4, color: C.green }]);
        const save = await rects(page, `{ node: ${N(33)} }`);
        if (!save.node || save.node.h < 300) throw new Error('保存图像 里没有图：' + JSON.stringify(save));
        const right = await shot(page, cropAround(save.node, { pad: 70, minW: 520, minH: 600 }, VP_L1), 'l1-ratio-2-3-result');
        return stitchH([left, right], 24);
      },
    });
  } },
  /** 第 53、54 步：宽高比选回 1:1、模型强度 0.8 / 0.7 各出一张，产物存成 l1-lora-08 / l1-lora-07（和页尾 l1-lora-strength 的格子比个大概） */
  'l1-lora-08': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-lora-08', { bool: true, strength: 0.8 }, { resultId: 'l1-lora-08', composite: 'l1-lora-strength', cell: 1, progressId: null });
  } },
  'l1-lora-07': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-lora-07', { bool: true, strength: 0.7 }, { resultId: 'l1-lora-07', composite: 'l1-lora-strength', cell: 2, progressId: null });
  } },

  /** 第 55、56 步：站点上的实验记录本：生成扫描（模型 / LoRA（强度）1.0, 0.8, 0.7），再加 2:3 那一行和今日基线 */
  'l1-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page, 'model', '1.0, 0.8, 0.7');
    return captureLab(page, 'l1-lab-log');
  } },
  'l1-lab-log-rows': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page, 'model', '1.0, 0.8, 0.7');
    await labFillRows(page, LAB_ROWS_L1);
    return captureLab(page, 'l1-lab-log-rows');
  } },
  // ================= 02-01 步骤图（手把手课文） =================
  // 起点是学习者照 01-02 存的 L1（l2-stage.mjs 的 L1_LEARNER，票 11 第 5 轮存下的那份，19 个节点）。各步的工作流状态由 l2Stage(step) / l2LabelStage(step) 给；
  // 近景用 focus（按节点自动定锚，scale 1），连线用 linkShotL2，整幅画布 2900 宽的视口、scale 0.7。走真实路径的：侧栏「工作流」点 L1、标签页右键「另存为」（L2 / L2_label）、
  // 拔线（拖动中 + 松手后）、往 创建列表 接前两条线、把列表拖到控件上、Ctrl 点选、Ctrl+C / Ctrl+Shift+V 粘分支；真出图七次走 Run 栏「运行」，产物 output/Anima/L2_0000N_.png、
  // L2_label_0000N_.png，拍完删，每张在 figures-out/<结果图 id>/ 留一份（PNG 加嵌在里面的 prompt / workflow）。

  /** 第 1 步：点侧栏「工作流」，再点列表里的 L1（真实点击）：L1 那一行框出，画布是上一课搭完的 19 个节点（视图是存下去时的），面板留着不收 */
  'l2-open-l1': { fresh: true, viewport: VP_WIDE, before: installL1, after: removeL1, async run(page) {
    const r = await openL1PanelShot(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: Math.min(VP_WIDE[0], Math.ceil(r.all.x + r.all.w + 60)), height: Math.min(VP_WIDE[1], Math.ceil(r.all.y + r.all.h + 60)) }, 'l2-open-l1', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 2 步：在 L1 的标签页上点右键「另存为」、输 L2 回车（真实的另存为，会写 workflows/L2.json，after 钩子删）：多出叫 L2 的标签页，L1 的还在；面板里 L1 和 L2 都在 */
  'l2-tab-l2': { fresh: true, viewport: VP_WIDE, before: installL1, after: removeL1, async run(page) {
    await openL1FromSidebar(page);
    await saveAsTab(page, 'L1', 'L2');
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), l1: P.tabRect('L1'), l2: P.tabRect('L2'), rowL1: P.workflowRow('L1'), rowL2: P.workflowRow('L2'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L2\.json$/.test(r.active || '') || r.nodes !== 19 || !r.l1 || !r.l2 || !r.rowL1 || !r.rowL2 || !r.panel?.w || r.ov.length) throw new Error('另存为 L2 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L2.json')) throw new Error('另存为后服务端 workflows/ 里没有 L2.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL2.y + r.rowL2.h + 40) }, 'l2-tab-l2', [
      { kind: 'box', x: r.l2.x - 4, y: -1, w: r.l2.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL2.x + 2, y: r.rowL2.y + 2, w: r.rowL2.w - 4, h: r.rowL2.h - 4, color: C.green },
    ]);
  } },

  /** 第 3 步：布尔值 的开关关着（Full 模式） */
  'l2-bool-off': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(2), 'L2', [43], `({ node: ${N(43)}, sw: P.domRect('[data-node-id="43"] button[role=switch]') })`, { pad: 120 });
    const state = await page.evaluate(`document.querySelector('[data-node-id="43"] button[role=switch]')?.getAttribute('data-state')`);
    if (state !== 'unchecked') throw new Error('布尔值 的开关不是关着的：' + state);
    return shot(page, clip, 'l2-bool-off', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pin(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h + 26, '①', C.blue)]);
  } },

  /** 第 4 步：保存图像 的文件名前缀改成 Anima/L2 */
  'l2-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(4), 'L2', [33], `{ save: ${N(33)}, prefix: ${W(33, 'filename_prefix')} }`);
    return shot(page, clip, 'l2-filename-prefix', [...rowPin(r.prefix, '①', C.green)]);
  } },

  /** 第 5 步：布尔值 正下方刚加的 浮点数，值 3 */
  'l2-float-3': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(5), 'L2', [43, 44], `({ bool: ${N(43)}, node: ${N(44)}, v: ${W(44, 'value')}, o: ${S('44-out-0')} })`, { pad: 90 });
    console.log(`\n  浮点数：${await page.evaluate(`document.querySelector('[data-node-id="44"]')?.innerText.replace(/\\s+/g, ' ')`)}；数字框里是 ${JSON.stringify(await page.evaluate(`document.querySelector('[data-node-id="44"] [data-widget-name="value"] input')?.value`))}`);
    return shot(page, clip, 'l2-float-3', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '44-out-0'))]);
  } },
  /** 第 6–10 步：第二个到第六个 浮点数 上下排着 */
  'l2-float-35': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-float-35', 6, FLOATS); } },
  'l2-float-4': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-float-4', 7, FLOATS); } },
  'l2-float-45': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-float-45', 8, FLOATS); } },
  'l2-float-5': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-float-5', 9, FLOATS); } },
  'l2-float-6': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-float-6', 10, FLOATS); } },

  /** 第 11 步：刚加上的 创建列表：左边两个空口 input0、input1，右边「列表」 */
  'l2-list-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(11), 'L2', [50], `({ node: ${N(50)}, in0: ${S('50-in-0')}, in1: ${S('50-in-1')}, out: ${S('50-out-0')} })`, { pad: 120 });
    const col = await page.call('slotColor', '50-out-0');
    return shot(page, clip, 'l2-list-added', [pinNear(r.in0, -14, '①', col, 'left'), pinNear(r.in1, 14, '②', col, 'left'), dotPin(r.out, '③', col)]);
  } },
  /** 第 12 步：从 3.0 的圆点拖到 input0（真实拖动）：连上了，创建列表 还是两个口 */
  'l2-link-3-list': { fresh: true, viewport: VP, async run(page) { return dragLinkShot(page, 'l2-link-3-list', 11, '44-out-0', L2_ID.clCfg, 0, 2); } },
  /** 第 13 步：从 3.5 的圆点拖到 input1（真实拖动）：连上了，下面多出第三个口 input2 */
  'l2-link-35-list': { fresh: true, viewport: VP, async run(page) { return dragLinkShot(page, 'l2-link-35-list', 12, '45-out-0', L2_ID.clCfg, 1, 3, '50-in-2'); } },
  /** 第 14–17 步：后四条线；每接满一个口下面多一个，第 17 步接完 input5 又多出 input6（最多到 input9） */
  'l2-link-4-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-4-list', 14, '46-out-0', 2, L2_ID.clCfg, '50-in-3'); } },
  'l2-link-45-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-45-list', 15, '47-out-0', 3, L2_ID.clCfg, '50-in-4'); } },
  'l2-link-5-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-5-list', 16, '48-out-0', 4, L2_ID.clCfg, '50-in-5'); } },
  'l2-link-6-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-6-list', 17, '49-out-0', 5, L2_ID.clCfg, '50-in-6'); } },

  /** 第 17 步后：整幅画布——L1 下面多了一列六个 浮点数 和一个 创建列表 */
  'l2-canvas-list': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2Stage(17), 'L2');
    return shot(page, l2Clip(r), 'l2-canvas-list');
  } },

  /** 第 18 步：拔线（真实拖动）。左：按住 K采样器 cfg 的输入圆点拖到空白处，线头跟着鼠标；右：松手后弹出的「搜索节点」搜索框。按 Esc 之后线才没了 */
  'l2-unplug-cfg': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, l2Stage(17), 'L2');
    await centerOn(page, [31], { vw: VP_WIDE, shift: [-350, -200] });
    await page.call('nextFrame');
    const ks = await rects(page, `({ ks: ${N(31)}, dot: ${S('31-in-6')} })`);
    const blank = { x: ks.ks.x + ks.ks.w + 460, y: ks.ks.y + ks.ks.h + 200 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    const clipA = { x: Math.floor(ks.ks.x - 130), y: Math.floor(ks.ks.y - 70), width: Math.ceil(blank.x - ks.ks.x + 520), height: Math.ceil(blank.y - ks.ks.y + 220) };
    let during = null;
    const u = await unplugDrag(page, 31, 6, blank, { during: async () => {
      const st = JSON.parse(await page.evaluate(`JSON.stringify({ cfg: app.graph._nodes.find((n) => String(n.id) === '31').inputs[6].link })`));
      if (st.cfg == null) throw new Error('拖动中 cfg 那条线已经没了：' + JSON.stringify(st));
      during = await shot(page, clipA, 'l2-unplug-cfg', [pin(ks.dot.x + 110, ks.dot.y + ks.dot.h / 2, '①', C.blue), label(blank.x - 300, blank.y + 34, '拖动中：线头跟着鼠标', C.amber)]);
    } });
    const sb = u.search;
    const clipB = { x: clipA.x, y: Math.min(clipA.y, Math.floor(sb.y - 40)), width: Math.max(clipA.width, Math.ceil(sb.x + sb.w + 40 - clipA.x)), height: Math.max(clipA.height, Math.ceil(sb.y + sb.h + 40 - clipA.y)) };
    if (clipB.x + clipB.width > VP_WIDE[0]) throw new Error(`搜索框伸出视口了：${JSON.stringify(sb)}`);
    const after = await shot(page, clipB, 'l2-unplug-cfg', [pin(sb.x + sb.w - 24, sb.y + 22, '②', C.amber)]);
    await escapeSearch(page, { linksBefore, nodeId: 31, inputSlot: 6 });
    return stitchPair(during, after);
  } },

  /** 第 19 步：创建列表 的「列表」连到 K采样器 的 cfg；切换 那一支还在画布上，只是不再连到 K采样器 */
  'l2-link-list-cfg': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-list-cfg', l2Stage(19), '50-out-0', '31-in-6', { extraIds: [42, 48] });
  } },

  /** 第 20 步：保存图像 先往右拖开，再加在 VAE解码 和 保存图像 之间的 图像表格：一个「图像」口、一栏「列数」4、底部的「显示高级输入」、BETA 角标 */
  'l2-grid-added': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { r, clip } = await focus(page, l2Stage(20), 'L2', [32, 51, 33], `({ dec: ${N(32)}, grid: ${N(51)}, save: ${N(33)}, inn: ${S('51-in-0')}, cols: ${W(51, 'columns')}, adv: P.domRect('[data-node-id="51"] [data-testid=advanced-inputs-button]') })`, { vw: VP_WIDE, pad: 80, minW: 1800, minH: 560 });
    const text = await page.evaluate(`document.querySelector('[data-node-id="51"]')?.innerText.replace(/\\s+/g, ' ')`);
    if (!/列数/.test(text) || !/显示高级输入/.test(text) || /单元格宽度/.test(text)) throw new Error('刚加上的图像表格不对：' + text);
    console.log(`\n  图像表格：${text}`);
    return shot(page, clip, 'l2-grid-added', [pin(r.inn.x - 24, r.inn.y - 24, '①', await page.call('slotColor', '51-in-0')), { kind: 'box', x: r.cols.ctrl.x - 2, y: r.cols.ctrl.y - 2, w: r.cols.ctrl.w + 4, h: r.cols.ctrl.h + 4, color: C.blue }, pin(r.cols.row.x - 24, r.cols.row.y + r.cols.row.h + 20, '②', C.blue), pinBeside(r.adv, '③', C.blue, 'right')]);
  } },
  /** 第 21 步：点了「显示高级输入」之后多出三栏：单元格宽度 256、单元格高度 256、间距 4 */
  'l2-grid-advanced': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(21), 'L2', [51], `({ cw: ${W(51, 'cell_width')}, ch: ${W(51, 'cell_height')}, pad: ${W(51, 'padding')} })`, { minW: 760 });
    return shot(page, clip, 'l2-grid-advanced', [...rowPin(r.cw, '①'), ...rowPin(r.ch, '②'), ...rowPin(r.pad, '③')]);
  } },
  /** 第 22 步：列数 3，单元格宽度 / 单元格高度 512，间距还是 4 */
  'l2-grid-params': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(22), 'L2', [51], `({ cols: ${W(51, 'columns')}, cw: ${W(51, 'cell_width')}, ch: ${W(51, 'cell_height')}, pad: ${W(51, 'padding')} })`, { minW: 760 });
    return shot(page, clip, 'l2-grid-params', [...rowPin(r.cols, '①', C.green), ...rowPin(r.cw, '②', C.green), ...rowPin(r.ch, '③', C.green)]);
  } },
  /** 第 23、24 步：VAE解码 → 图像表格、图像表格 → 保存图像（后者顶掉 VAE解码 直连的那条） */
  'l2-link-decode-grid': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-decode-grid', l2Stage(23), '32-out-0', '51-in-0', { extraIds: [33] });
  } },
  'l2-link-grid-save': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-grid-save', l2Stage(24), '51-out-0', '33-in-0', { extraIds: [32] });
  } },
  /** 一维扫描段末的整幅画布 */
  'l2-canvas-1d': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2Stage(24), 'L2');
    return shot(page, l2Clip(r), 'l2-canvas-1d');
  } },
  /** 第 25–26 步：点「运行」真出图（六个 cfg 各一张，拼成两行三列），进度条出来时截一张；产物存成 l2-cfg-grid */
  'l2-running-1d': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-1d', l2Stage(24), 'L2', 'L2', { resultId: 'l2-cfg-grid' });
  } },
  /** 第 27 步：实验记录本——生成扫描 cfg 六行，目的 / 结论 / 文件名手写 */
  'l2-lab-log-cfg': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL2(page, 27);
    return captureLab(page, 'l2-lab-log-cfg');
  } },

  /** 第 28 步：空Latent图像 的 批量大小 改成 4 */
  'l2-batch-4': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(28), 'L2', [30], `({ node: ${N(30)}, w: ${W(30, 'width')}, h: ${W(30, 'height')}, b: ${W(30, 'batch_size')} })`, { pad: 120 });
    return shot(page, clip, 'l2-batch-4', [...rowPin(r.b, '①', C.green)]);
  } },
  /** 第 29 步：图像表格 的 列数 改成 4 */
  'l2-grid-cols-4': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(29), 'L2', [51], `({ cols: ${W(51, 'columns')}, cw: ${W(51, 'cell_width')}, ch: ${W(51, 'cell_height')} })`, { minW: 760 });
    return shot(page, clip, 'l2-grid-cols-4', [...rowPin(r.cols, '①', C.green)]);
  } },
  /** 第 30–31 步：点「运行」（24 张），进度条出来时截一张；产物存成 l2-cfg-seeds-grid */
  'l2-running-2d': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-2d', l2Stage(29), 'L2', 'L2', { resultId: 'l2-cfg-seeds-grid', minProgress: 0.3 });
  } },
  /** 第 32 步：实验记录本多了一行 cfg × 种子 */
  'l2-lab-log-2d': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL2(page, 32);
    return captureLab(page, 'l2-lab-log-2d');
  } },

  /** 第 33 步：刚加上的 绘制文字覆盖：左边「图像」口、一栏「文字」、字体大小 / 颜色 / 位置 / 对齐 / 描边，右边「图像」口 */
  'l2-overlay-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(33), 'L2', [52], `({ node: ${N(52)}, inn: ${S('52-in-0')}, text: ${W(52, 'text')}, out: ${S('52-out-0')} })`, { pad: 120 });
    console.log(`\n  绘制文字覆盖：${await page.evaluate(`document.querySelector('[data-node-id="52"]')?.innerText.replace(/\\s+/g, ' ')`)}`);
    return shot(page, clip, 'l2-overlay-added', [dotPin(r.inn, '①', await page.call('slotColor', '52-in-0'), 'left'), ...rowPin(r.text, '②'), dotPin(r.out, '③', await page.call('slotColor', '52-out-0'))]);
  } },
  /** 第 34、35 步：VAE解码 → 绘制文字覆盖、绘制文字覆盖 → 图像表格（顶掉 VAE解码 直连的那条） */
  'l2-link-decode-overlay': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-decode-overlay', l2Stage(34), '32-out-0', '52-in-0', { extraIds: [51] });
  } },
  'l2-link-overlay-grid': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-overlay-grid', l2Stage(35), '52-out-0', '51-in-0', { extraIds: [32] });
  } },
  /** 第 36 步：VAE解码 下面刚加的 字符串，值 cfg 3 */
  'l2-str-3': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(36), 'L2', [32, 53], `({ dec: ${N(32)}, node: ${N(53)}, v: ${W(53, 'value')}, o: ${S('53-out-0')} })`, { pad: 90 });
    console.log(`\n  字符串：${await page.evaluate(`document.querySelector('[data-node-id="53"]')?.innerText.replace(/\\s+/g, ' ')`)}；文本框里是 ${JSON.stringify(await page.evaluate(`document.querySelector('[data-node-id="53"] [data-widget-name="value"] input')?.value`))}`);
    return shot(page, clip, 'l2-str-3', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '53-out-0'))]);
  } },
  /** 第 37–41 步：第二个到第六个 字符串 */
  'l2-str-35': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-35', 37, STRS); } },
  'l2-str-4': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-4', 38, STRS); } },
  'l2-str-45': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-45', 39, STRS); } },
  'l2-str-5': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-5', 40, STRS); } },
  'l2-str-6': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-6', 41, STRS); } },
  /** 第 42 步：第二个 创建列表，和第一个长得一样 */
  'l2-list-label-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await focus(page, l2Stage(42), 'L2', [59, 53, 58], `({ node: ${N(59)}, s3: ${N(53)}, s6: ${N(58)} })`, { pad: 90 });
    return shot(page, clip, 'l2-list-label-added');
  } },
  /** 第 43–48 步：六个 字符串 接进第二个 创建列表 */
  'l2-link-label-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-3', 43, '53-out-0', 0, L2_ID.clLabel); } },
  'l2-link-label-35': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-35', 44, '54-out-0', 1, L2_ID.clLabel, '59-in-2'); } },
  'l2-link-label-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-4', 45, '55-out-0', 2, L2_ID.clLabel); } },
  'l2-link-label-45': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-45', 46, '56-out-0', 3, L2_ID.clLabel); } },
  'l2-link-label-5': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-5', 47, '57-out-0', 4, L2_ID.clLabel); } },
  'l2-link-label-6': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-label-6', 48, '58-out-0', 5, L2_ID.clLabel, '59-in-6'); } },
  /** 第 49 步：把 创建列表 的「列表」拖到 绘制文字覆盖 的「文字」框上（真实拖动）：「文字」变成输入圆点，一条线连过来 */
  'l2-link-list-text': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l2Stage(48), 'L2');
    await centerOn(page, [L2_ID.clLabel, L2_ID.ov], { vw: VP });
    const a = await dragToWidget(page, '59-out-0', L2_ID.ov, 'text');
    const r = await rects(page, `({ a: ${N(L2_ID.clLabel)}, b: ${N(L2_ID.ov)}, out: ${S('59-out-0')}, inn: ${S(a.key)} })`);
    await page.parkMouse(r.b.x + 200, r.b.y + r.b.h + 120);
    await page.call('nextFrame');
    console.log(`\n  「文字」变成输入口：${a.key}；下拉框 ${a.combo}，控件行 ${a.widgetNames.join(',')}`);
    if (a.combo || a.value !== null) throw new Error('松手后「文字」还能编辑：' + JSON.stringify(a));
    return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP), 'l2-link-list-text', [dotPin(r.out, '①', await page.call('slotColor', '59-out-0')), dotPin(r.inn, '②', await page.call('slotColor', a.key), 'left')]);
  } },
  /** 给网格标上参数值段末的整幅画布 */
  'l2-canvas-label': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2Stage(49), 'L2');
    return shot(page, l2Clip(r), 'l2-canvas-label');
  } },
  /** 第 50–51 步：点「运行」（带字的二维网格），进度条出来时截一张（K采样器 和 绘制文字覆盖 上都有）；产物存成 l2-cfg-seeds-list */
  'l2-running-label': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-label', l2Stage(49), 'L2', 'L2', { resultId: 'l2-cfg-seeds-list', minProgress: 0.3, extraNodes: [L2_ID.ov] });
  } },

  /** 第 52 步：把 创建列表 从 K采样器 的 cfg 上拔掉（真实拖动 + Esc）：数字框回来了，显示 4 */
  'l2-unplug-cfg-list': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l2Stage(51), 'L2');
    await centerOn(page, [31], { vw: VP, shift: [0, -120] });
    const ks = (await rects(page, `({ ks: ${N(31)} })`)).ks;
    const blank = { x: ks.x + ks.w + 400, y: ks.y + ks.h + 120 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    await unplugDrag(page, 31, 6, blank);
    await escapeSearch(page, { linksBefore, nodeId: 31, inputSlot: 6 });
    await page.parkMouse(ks.x - 200, ks.y + ks.h + 200);
    await page.call('nextFrame');
    const r = await rects(page, `({ ks: ${N(31)}, row: ${W(31, 'cfg')}, value: document.querySelector('[data-node-id="31"] [data-widget-name="cfg"] input')?.value })`);
    console.log(`\n  拔掉之后 cfg：${JSON.stringify(r.value)}`);
    if (r.value !== '4.0' && r.value !== '4') throw new Error('拔掉之后 cfg 的数字框没回来：' + JSON.stringify(r));
    return shot(page, cropAround(ks, { pad: 100, minW: 900, minH: 600 }, VP), 'l2-unplug-cfg-list', [...rowPin(r.row, '①', C.green)]);
  } },
  /** 第 53 步：加载VAE 和 空Latent图像 下面刚加的 字符串，值 euler */
  'l2-sampler-1': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(53), 'L2', [12, 30, 60], `({ latent: ${N(30)}, node: ${N(60)}, v: ${W(60, 'value')}, o: ${S('60-out-0')} })`, { pad: 90 });
    return shot(page, clip, 'l2-sampler-1', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '60-out-0'))]);
  } },
  /** 第 54–58 步：第二个到第六个采样器 字符串 */
  'l2-sampler-2': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-sampler-2', 54, SAMPS); } },
  'l2-sampler-3': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-sampler-3', 55, SAMPS); } },
  'l2-sampler-4': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-sampler-4', 56, SAMPS); } },
  'l2-sampler-5': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-sampler-5', 57, SAMPS); } },
  'l2-sampler-6': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-sampler-6', 58, SAMPS); } },
  /** 第 59 步：第三个 创建列表 */
  'l2-list-sampler-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await focus(page, l2Stage(59), 'L2', [L2_ID.clSmp, 60, 65], `({ node: ${N(L2_ID.clSmp)}, p1: ${N(60)}, p6: ${N(65)} })`, { pad: 90 });
    return shot(page, clip, 'l2-list-sampler-added');
  } },
  /** 第 60–65 步：六个采样器 字符串 接进第三个 创建列表 */
  'l2-link-sampler-1': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-1', 60, '60-out-0', 0, L2_ID.clSmp); } },
  'l2-link-sampler-2': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-2', 61, '61-out-0', 1, L2_ID.clSmp, '66-in-2'); } },
  'l2-link-sampler-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-3', 62, '62-out-0', 2, L2_ID.clSmp); } },
  'l2-link-sampler-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-4', 63, '63-out-0', 3, L2_ID.clSmp); } },
  'l2-link-sampler-5': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-5', 64, '64-out-0', 4, L2_ID.clSmp); } },
  'l2-link-sampler-6': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-sampler-6', 65, '65-out-0', 5, L2_ID.clSmp, '66-in-6'); } },
  /** 第 66 步：把 创建列表 的「列表」拖到 K采样器 的「采样器名称」下拉框上（真实拖动）：下拉框变成输入圆点，一条线连过来 */
  'l2-link-list-sampler': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, l2Stage(65), 'L2');
    await centerOn(page, [L2_ID.clSmp, 31], { vw: VP_WIDE, shift: [-60, 0] });
    const a = await dragToWidget(page, '66-out-0', 31, 'sampler_name');
    const r = await rects(page, `({ a: ${N(L2_ID.clSmp)}, b: ${N(31)}, out: ${S('66-out-0')}, inn: ${S(a.key)} })`);
    await page.parkMouse(r.b.x + 100, r.b.y + r.b.h + 80);
    await page.call('nextFrame');
    console.log(`\n  「采样器名称」变成输入口：${a.key}；下拉框 ${a.combo}，控件行 ${a.widgetNames.join(',')}`);
    if (a.combo) throw new Error('松手后「采样器名称」的下拉框还在：' + JSON.stringify(a));
    return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP_WIDE), 'l2-link-list-sampler', [dotPin(r.out, '①', await page.call('slotColor', '66-out-0')), dotPin(r.inn, '②', await page.call('slotColor', a.key), 'left')]);
  } },
  /** 第 67 步：同一个「列表」再拖一条到 绘制文字覆盖 的「文字」（左：列表圆点接着两条线；右：「文字」上的线换成了从这个 创建列表 来的） */
  'l2-link-list-text-2': { fresh: true, viewport: VP, async run(page) {
    const wf = l2Stage(67);
    const left = await focus(page, wf, 'L2', [L2_ID.clSmp], `({ node: ${N(L2_ID.clSmp)}, out: ${S('66-out-0')} })`, { pad: 110 });
    const l = await shot(page, left.clip, 'l2-link-list-text-2', [dotPin(left.r.out, '①', await page.call('slotColor', '66-out-0'))]);
    const right = await focus(page, wf, 'L2', [L2_ID.ov], `({ node: ${N(L2_ID.ov)}, inn: ${S('52-in-1')} })`, { pad: 110 });
    const r = await shot(page, right.clip, 'l2-link-list-text-2', [dotPin(right.r.inn, '②', await page.call('slotColor', '52-in-1'), 'left')]);
    return stitchPair(l, r);
  } },
  /** 第 68 步：批量大小 回到 1、列数 回到 3（两处离得远，两张近景左右拼） */
  'l2-batch-1-cols-3': { fresh: true, viewport: VP, async run(page) {
    const wf = l2Stage(68);
    const left = await focus(page, wf, 'L2', [30], `({ b: ${W(30, 'batch_size')} })`, { pad: 110 });
    const l = await shot(page, left.clip, 'l2-batch-1-cols-3', [...rowPin(left.r.b, '①', C.green)]);
    const right = await focus(page, wf, 'L2', [51], `({ cols: ${W(51, 'columns')} })`, { pad: 110, minW: 760 });
    const r = await shot(page, right.clip, 'l2-batch-1-cols-3', [...rowPin(right.r.cols, '②', C.green)]);
    return stitchPair(l, r);
  } },
  /** 扫采样器段末的整幅画布 */
  'l2-canvas-samplers': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2Stage(68), 'L2');
    return shot(page, l2Clip(r), 'l2-canvas-samplers');
  } },
  /** 第 69–70 步：点「运行」（六个采样器各一张，带名字），进度条出来时截一张；产物存成 l2-samplers-list */
  'l2-running-samplers': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-samplers', l2Stage(68), 'L2', 'L2', { resultId: 'l2-samplers-list', extraNodes: [L2_ID.ov] });
  } },
  /** 第 71 步：实验记录本——生成扫描 采样器 / 调度器 六行 */
  'l2-lab-log-samplers': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL2(page, 71);
    return captureLab(page, 'l2-lab-log-samplers');
  } },

  /** 第 72 步：K采样器 下面刚加的 整数，数值 10；数字右边的铅笔按钮是「固定值」 */
  'l2-int-10': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2Stage(72), 'L2', [31, 67], `({ ks: ${N(31)}, node: ${N(67)}, v: ${W(67, 'value')}, ctrl: P.domRect('[data-node-id="67"] button[data-testid=value-control]') })`, { pad: 90 });
    console.log(`\n  整数：${await page.evaluate(`document.querySelector('[data-node-id="67"]')?.innerText.replace(/\\s+/g, ' ')`)}`);
    return shot(page, clip, 'l2-int-10', [...rowPin(r.v, '①'), pinBeside(r.ctrl, '②', C.blue, 'right')]);
  } },
  /** 第 73–76 步：第二个到第五个 整数 */
  'l2-int-20': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-int-20', 73, INTS); } },
  'l2-int-30': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-int-30', 74, INTS); } },
  'l2-int-40': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-int-40', 75, INTS); } },
  'l2-int-50': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-int-50', 76, INTS); } },
  /** 第 77 步：第四个 创建列表（五个 整数 的右下方） */
  'l2-list-steps-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await focus(page, l2Stage(77), 'L2', [L2_ID.clSteps, 67, 71], `({ node: ${N(L2_ID.clSteps)}, i1: ${N(67)}, i5: ${N(71)} })`, { pad: 90 });
    return shot(page, clip, 'l2-list-steps-added');
  } },
  /** 第 78–82 步：五个 整数 接进第四个 创建列表；第 82 步接完 input4 又多出一个空口 input5 */
  'l2-link-steps-1': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-steps-1', 78, '67-out-0', 0, L2_ID.clSteps); } },
  'l2-link-steps-2': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-steps-2', 79, '68-out-0', 1, L2_ID.clSteps, '72-in-2'); } },
  'l2-link-steps-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-steps-3', 80, '69-out-0', 2, L2_ID.clSteps); } },
  'l2-link-steps-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-steps-4', 81, '70-out-0', 3, L2_ID.clSteps); } },
  'l2-link-steps-5': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-link-steps-5', 82, '71-out-0', 4, L2_ID.clSteps, '72-in-5'); } },
  /** 第 83 步：创建列表 的「列表」连到 K采样器 的 步数（顶掉从 切换 来的那条） */
  'l2-link-list-steps': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShotL2(page, 'l2-link-list-steps', l2Stage(83), '72-out-0', '31-in-5', { vw: VP_WIDE, extraIds: [41] });
  } },
  /** 第 85 步：第二个 创建列表 的「列表」拖到 绘制文字覆盖 的「文字」圆点上松手：顶掉采样器列表那条，标签列表重新接回「文字」 */
  'l2-link-label-text-back': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-link-label-text-back', l2Stage(85), '59-out-0', '52-in-1', { extraIds: [L2_ID.clSmp] });
  } },
  /** 第 86 步：六个标签 字符串 的值改成 steps 10 到 steps 50，第六个还是 cfg 6 */
  'l2-labels-steps': { fresh: true, viewport: VP, async run(page) {
    return columnShot(page, 'l2-labels-steps', 86, STRS, { mark: (r) => [{ kind: 'box', x: r.n5.x - 4, y: r.n5.y - 4, w: r.n5.w + 8, h: r.n5.h + 8, color: C.amber }, label(r.n5.x + r.n5.w + 40, r.n5.y + 10, '第六个还是 cfg 6，先不动', C.amber)] });
  } },
  /** 第 87 步：把第六个 字符串 从 创建列表 上拔掉（真实拖动 + Esc）：input5 空了，只剩五条线 */
  'l2-unplug-label-6': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l2Stage(86), 'L2');
    await centerOn(page, [L2_ID.clLabel, 58], { vw: VP });
    const cl = (await rects(page, `({ cl: ${N(L2_ID.clLabel)} })`)).cl;
    const blank = { x: cl.x + cl.w + 330, y: cl.y + cl.h + 330 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    await unplugDrag(page, L2_ID.clLabel, 5, blank);
    await escapeSearch(page, { linksBefore, nodeId: L2_ID.clLabel, inputSlot: 5 });
    await page.parkMouse(cl.x - 200, cl.y + cl.h + 200);
    await page.call('nextFrame');
    const r = await rects(page, `({ a: ${N(58)}, b: ${N(L2_ID.clLabel)}, dot: ${S('59-in-5')} })`);
    return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP), 'l2-unplug-label-6', [dotPin(r.dot, '①', await page.call('slotColor', '59-in-5'), 'left')]);
  } },
  /** 练习 steps 段末的整幅画布 */
  'l2-canvas-steps': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2Stage(87), 'L2');
    return shot(page, l2Clip(r), 'l2-canvas-steps');
  } },
  /** 第 88–89 步：点「运行」（五个步数各出一张，带字，最后一格空着），进度条出来时截一张；产物存成 l2-steps-result */
  'l2-running-steps': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-steps', l2Stage(87), 'L2', 'L2', { resultId: 'l2-steps-result', extraNodes: [L2_ID.ov] });
  } },
  /** 第 84 步：把 创建列表 到 采样器名称 的线拔掉（真实拖动 + Esc）：下拉框自己回来了，显示 euler */
  'l2-unplug-sampler': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l2Stage(83), 'L2');
    await centerOn(page, [31], { vw: VP, shift: [0, -120] });
    const ks = (await rects(page, `({ ks: ${N(31)} })`)).ks;
    const blank = { x: ks.x + ks.w + 400, y: ks.y + ks.h + 120 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    await unplugDrag(page, 31, 7, blank);
    await escapeSearch(page, { linksBefore, nodeId: 31, inputSlot: 7 });
    await page.parkMouse(ks.x - 200, ks.y + ks.h + 200);
    await page.call('nextFrame');
    const r = await rects(page, `({ ks: ${N(31)}, row: ${W(31, 'sampler_name')}, combo: P.domRect('[data-node-id="31"] [data-widget-name="sampler_name"] button[role=combobox]'), text: document.querySelector('[data-node-id="31"] [data-widget-name="sampler_name"]')?.innerText })`);
    console.log(`\n  拔掉之后 采样器名称：${JSON.stringify(r.text)}，下拉框 ${!!r.combo}`);
    if (!r.combo || !/euler/.test(r.text || '')) throw new Error('拔掉之后 采样器名称 的下拉框没回来：' + JSON.stringify(r));
    return shot(page, cropAround(ks, { pad: 100, minW: 900, minH: 600 }, VP), 'l2-unplug-sampler', [...rowPin(r.row, '①', C.green)]);
  } },
  /** 第 91 步：六个采样器 字符串 改成调度器名 */
  'l2-str-schedulers': { fresh: true, viewport: VP, async run(page) { return columnShot(page, 'l2-str-schedulers', 90, SAMPS); } },
  /** 第 90 步：把 创建列表 从 K采样器 的 步数 上拔掉（真实拖动 + Esc）：数字框回来了，显示 30 */
  'l2-unplug-steps-list': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l2Stage(89), 'L2');
    await centerOn(page, [31], { vw: VP, shift: [0, -120] });
    const ks = (await rects(page, `({ ks: ${N(31)} })`)).ks;
    const blank = { x: ks.x + ks.w + 400, y: ks.y + ks.h + 120 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    await unplugDrag(page, 31, 5, blank);
    await escapeSearch(page, { linksBefore, nodeId: 31, inputSlot: 5 });
    await page.parkMouse(ks.x - 200, ks.y + ks.h + 200);
    await page.call('nextFrame');
    const r = await rects(page, `({ ks: ${N(31)}, row: ${W(31, 'steps')}, value: document.querySelector('[data-node-id="31"] [data-widget-name="steps"] input')?.value })`);
    console.log(`
  拔掉之后 步数：${JSON.stringify(r.value)}`);
    if (r.value !== '30') throw new Error('拔掉之后 步数 的数字框没回来：' + JSON.stringify(r));
    return shot(page, cropAround(ks, { pad: 100, minW: 900, minH: 600 }, VP), 'l2-unplug-steps-list', [...rowPin(r.row, '①', C.green)]);
  } },
  /** 第 92 步：把 创建列表 的「列表」拖到 K采样器 的「调度器」下拉框上（真实拖动）：下拉框变成输入圆点，一条线连过来 */
  'l2-link-list-scheduler': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, l2Stage(91), 'L2');
    await centerOn(page, [L2_ID.clSmp, 31], { vw: VP_WIDE, shift: [-60, 0] });
    const a = await dragToWidget(page, '66-out-0', 31, 'scheduler');
    const r = await rects(page, `({ a: ${N(L2_ID.clSmp)}, b: ${N(31)}, out: ${S('66-out-0')}, inn: ${S(a.key)} })`);
    await page.parkMouse(r.b.x + 100, r.b.y + r.b.h + 80);
    await page.call('nextFrame');
    if (a.combo) throw new Error('松手后「调度器」的下拉框还在：' + JSON.stringify(a));
    return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP_WIDE), 'l2-link-list-scheduler', [dotPin(r.out, '①', await page.call('slotColor', '66-out-0')), dotPin(r.inn, '②', await page.call('slotColor', a.key), 'left')]);
  } },
  /** 第 93 步：第三个 创建列表 的「列表」拖到 绘制文字覆盖 的「文字」圆点上松手：顶掉标签列表那条，调度器名当标签 */
  'l2-link-sampler-text-back': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShotL2(page, 'l2-link-sampler-text-back', l2Stage(93), '66-out-0', '52-in-1', { vw: VP_WIDE, extraIds: [L2_ID.clLabel] });
  } },
  /** 第 94–95 步：点「运行」（六个调度器各一张，带名字），进度条出来时截一张；产物存成 l2-schedulers-list */
  'l2-running-schedulers': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-running-schedulers', l2Stage(95), 'L2', 'L2', { resultId: 'l2-schedulers-list', extraNodes: [L2_ID.ov] });
  } },
  /** 第 96 步：实验记录本——steps 五行（生成扫描）加调度器六行，检查结果里没有红色 */
  'l2-lab-log-practice': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL2(page, 96);
    return captureLab(page, 'l2-lab-log-practice');
  } },

  /** 第 97 步：点开 L1（L2 的标签页开着），在 L1 的标签页上右键「另存为」输 L2_label（真实的另存为，写 workflows/L2_label.json，after 钩子删）：多出叫 L2_label 的标签页 */
  'l2-tab-label': { fresh: true, viewport: VP_WIDE, before: installL1L2, after: removeL1, async run(page) {
    await openL1FromSidebar(page, 'L2', 48);
    await openWorkflowPanel(page);
    await clickWorkflowRow(page, 'L1', 19);
    const x = await rects(page, `{ x: P.center('[data-testid=workflows-sidebar] [data-testid=sidebar-close-button]') }`);
    if (x.x) { await page.click(x.x.x, x.x.y); await sleep(500); }
    await page.parkMouse(800, 700);
    await saveAsTab(page, 'L1', 'L2_label');
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), l1: P.tabRect('L1'), l2: P.tabRect('L2'), lbl: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => (b.innerText || '').trim().startsWith('L2_label'))), rowL1: P.workflowRow('L1'), rowLbl: P.workflowRow('L2_label'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L2_label\.json$/.test(r.active || '') || r.nodes !== 19 || !r.lbl || !r.l1 || !r.l2 || !r.rowLbl || r.ov.length) throw new Error('另存为 L2_label 之后的状态不对：' + JSON.stringify(r));
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowLbl.y + r.rowLbl.h + 40) }, 'l2-tab-label', [
      { kind: 'box', x: r.lbl.x - 4, y: -1, w: r.lbl.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.blue },
      { kind: 'box', x: r.rowLbl.x + 2, y: r.rowLbl.y + 2, w: r.rowLbl.w - 4, h: r.rowLbl.h - 4, color: C.green },
    ]);
  } },
  /** 第 98 步：保存图像 的文件名前缀改成 Anima/L2_label */
  'l2-filename-label': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2LabelStage(98), 'L2_label', [33], `{ save: ${N(33)}, prefix: ${W(33, 'filename_prefix')} }`);
    return shot(page, clip, 'l2-filename-label', [...rowPin(r.prefix, '①', C.green)]);
  } },
  /** 第 99 步：保存图像 先往右拖开，再加在 VAE解码 右边的 绘制文字覆盖，「文字」填 cfg 3 */
  'l2-label-overlay': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2LabelStage(99), 'L2_label', [LABEL_ID.ov1], `({ node: ${N(LABEL_ID.ov1)}, text: ${W(LABEL_ID.ov1, 'text')} })`, { pad: 120 });
    const v = await page.evaluate(`document.querySelector('[data-node-id="${LABEL_ID.ov1}"] [data-widget-name="text"] textarea, [data-node-id="${LABEL_ID.ov1}"] [data-widget-name="text"] input')?.value`);
    if (v !== 'cfg 3') throw new Error(`绘制文字覆盖 的「文字」里是「${v}」，不是 cfg 3`);
    return shot(page, clip, 'l2-label-overlay', [...rowPin(r.text, '①')]);
  } },
  /** 第 96、97 步：VAE解码 → 绘制文字覆盖、绘制文字覆盖 → 保存图像（顶掉 VAE解码 直连的那条） */
  'l2-label-link-decode': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-label-link-decode', l2LabelStage(100), '32-out-0', `${LABEL_ID.ov1}-in-0`, { name: 'L2_label' });
  } },
  'l2-label-link-save': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShotL2(page, 'l2-label-link-save', l2LabelStage(101), `${LABEL_ID.ov1}-out-0`, '33-in-0', { vw: VP_WIDE, extraIds: [32], name: 'L2_label' });
  } },
  /** 第 102 步：点 K采样器 的标题栏，按住 Ctrl 再点 VAE解码 和 绘制文字覆盖 的标题栏（真实点击）：三个都带着白边 */
  'l2-label-select': { fresh: true, viewport: VP_L2, async run(page) {
    await stage(page, l2LabelStage(102), 'L2_label');
    await centerOn(page, [31, 32, LABEL_ID.ov1], { scale: 0.9, vw: VP_L2, shift: [0, -330] });
    await selectThree(page, [31, 32, LABEL_ID.ov1]);
    await page.parkMouse(2600, 1100);
    await page.call('nextFrame');
    const r = await rects(page, `({ ks: ${N(31)}, dec: ${N(32)}, ov: ${N(LABEL_ID.ov1)} })`);
    return shot(page, cropAround(union(r.ks, r.dec, r.ov), { pad: 110, minW: 1200, minH: 600 }, VP_L2), 'l2-label-select', [pin(r.ks.x - 16, r.ks.y - 16, '①', C.blue), pin(r.dec.x - 16, r.dec.y - 16, '②', C.blue), pin(r.ov.x - 16, r.ov.y - 16, '③', C.blue)]);
  } },
  /** 第 103 步：Ctrl+C、Ctrl+Shift+V（真实的按键）：第二支出现在第一支下面，三个连着，第二个 K采样器 的六条线从外面接着 */
  'l2-label-paste': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await labelPaste(page, 1);
    return shot(page, r.clip, 'l2-label-paste', r.pins);
  } },
  /** 第 104 步：再按一次 Ctrl+Shift+V：第三支出现在第二支下面，同样连着外面 */
  'l2-label-paste-2': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await labelPaste(page, 2);
    return shot(page, r.clip, 'l2-label-paste-2', r.pins);
  } },
  /** 第 105 步：第二个 K采样器 的 cfg 拔掉、填 3.5；第二个 绘制文字覆盖 的「文字」改成 cfg 3.5（两张近景左右拼） */
  'l2-label-cfg-2': { fresh: true, viewport: VP, async run(page) {
    return pairShot(page, 'l2-label-cfg-2', l2LabelStage(105), [LABEL_ID.ks2, LABEL_ID.ov2], 'cfg', 'text');
  } },
  /** 第 106 步：第三个 K采样器 的 cfg 填 4；第三个 绘制文字覆盖 的「文字」改成 cfg 4 */
  'l2-label-cfg-3': { fresh: true, viewport: VP, async run(page) {
    return pairShot(page, 'l2-label-cfg-3', l2LabelStage(106), [LABEL_ID.ks3, LABEL_ID.ov3], 'cfg', 'text');
  } },
  /** 第 107 步：第一个 K采样器 的 cfg 拔掉、填 3 */
  'l2-label-cfg-1': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2LabelStage(107), 'L2_label', [31], `({ cfg: ${W(31, 'cfg')} })`, { pad: 120 });
    return shot(page, clip, 'l2-label-cfg-1', [...rowPin(r.cfg, '①', C.green)]);
  } },
  /** 第 108 步：刚加上的 批量图像：image0、image1 两个口，右边「图像」 */
  'l2-label-batch-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2LabelStage(108), 'L2_label', [LABEL_ID.batch, LABEL_ID.ov1], `({ node: ${N(LABEL_ID.batch)}, in0: ${S(`${LABEL_ID.batch}-in-0`)}, in1: ${S(`${LABEL_ID.batch}-in-1`)}, out: ${S(`${LABEL_ID.batch}-out-0`)}, ov: ${N(LABEL_ID.ov1)} })`, { pad: 120 });
    const col = await page.call('slotColor', `${LABEL_ID.batch}-out-0`);
    return shot(page, clip, 'l2-label-batch-added', [pinNear(r.in0, -14, '①', col, 'left'), pinNear(r.in1, 14, '②', col, 'left'), dotPin(r.out, '③', col)]);
  } },
  /** 第 109–111 步：三支的 绘制文字覆盖 接进 批量图像（接满一个多一个口） */
  'l2-label-link-batch-1': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-label-link-batch-1', 109, `${LABEL_ID.ov1}-out-0`, 0, LABEL_ID.batch, null, { label: true }); } },
  'l2-label-link-batch-2': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-label-link-batch-2', 110, `${LABEL_ID.ov2}-out-0`, 1, LABEL_ID.batch, `${LABEL_ID.batch}-in-2`, { label: true }); } },
  'l2-label-link-batch-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l2-label-link-batch-3', 111, `${LABEL_ID.ov3}-out-0`, 2, LABEL_ID.batch, null, { label: true }); } },
  /** 第 112 步：加在 批量图像 和 保存图像 之间的 图像表格：列数 3、单元格 512 */
  'l2-label-grid': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l2LabelStage(112), 'L2_label', [LABEL_ID.grid, LABEL_ID.batch], `({ grid: ${N(LABEL_ID.grid)}, batch: ${N(LABEL_ID.batch)}, cols: ${W(LABEL_ID.grid, 'columns')}, cw: ${W(LABEL_ID.grid, 'cell_width')}, ch: ${W(LABEL_ID.grid, 'cell_height')} })`, { pad: 90, minW: 1000 });
    return shot(page, clip, 'l2-label-grid', [...rowPin(r.cols, '①'), ...rowPin(r.cw, '②'), ...rowPin(r.ch, '③')]);
  } },
  /** 第 109、110 步：批量图像 → 图像表格、图像表格 → 保存图像（顶掉 绘制文字覆盖 直连的那条） */
  'l2-label-link-grid': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-label-link-grid', l2LabelStage(113), `${LABEL_ID.batch}-out-0`, `${LABEL_ID.grid}-in-0`, { name: 'L2_label' });
  } },
  'l2-label-link-grid-save': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l2-label-link-grid-save', l2LabelStage(114), `${LABEL_ID.grid}-out-0`, '33-in-0', { extraIds: [LABEL_ID.ov1], name: 'L2_label' });
  } },
  /** 练习分支段末的整幅画布 L2_label */
  'l2-canvas-branch': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l2Canvas(page, l2LabelStage(114), 'L2_label');
    return shot(page, l2Clip(r), 'l2-canvas-branch');
  } },
  /** 第 115–116 步：点「运行」（三支各一张，带字），三个 K采样器 上都有进度条；产物存成 l2-label-result */
  'l2-label-running': { fresh: true, viewport: VP_L2, async run(page) {
    return l2RunShot(page, 'l2-label-running', l2LabelStage(116), 'L2_label', 'L2_label', { resultId: 'l2-label-result', extraNodes: [LABEL_ID.ks2, LABEL_ID.ks3, LABEL_ID.ov1, LABEL_ID.ov2, LABEL_ID.ov3] });
  } },
  /** 第 117 步：实验记录本——点「+ 今日基线」之后多出的一条，模型 / 采样器 / cfg / steps / 复盘 都填了 */
  'l2-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL2(page, 117);
    return captureLab(page, 'l2-baseline');
  } },

  // ================= 03-01 步骤图（手把手课文） =================
  // 起点是学习者照 01-02 存的 L1（l2-stage.mjs 的 L1_LEARNER，票 11 第 5 轮存下的那份，19 个节点）。各步的工作流状态由 l3Stage(step) 给；
  // 近景用 focus（scale 1），连线用 linkShotL2，整幅画布 2900 宽的视口、scale 0.68。走真实路径的：侧栏「工作流」点 L1、标签页右键「另存为」L3、
  // 搜索框加节点（加载图像、第二个 K采样器）、加载图像 的选图面板（已导入 → 搜索 → 点缩略图）、「显示高级输入」、把列表拖到 降噪 上变输入口、拔线（Esc 之后数字框回来）、
  // 六处顶掉（拖到接着线的输入圆点上松手，核连线数不变、来源换了）、拨 布尔值、UNet名称 下拉选 Aesthetic、种子框改 11 / 42、种子菜单选「固定值」、填参数、文本框 Ctrl+A 粘提示词；
  // 真出图五次走 Run 栏「运行」，产物 output/Anima/L3_0000N_.png，拍完删，每张在 figures-out/<结果图 id>/ 留一份（PNG 加嵌在里面的 prompt / workflow），
  // 三张单图和页尾 figures.py 那三张逐字节比。输入图：output/Anima/L0_00001_.png 复制到服务端 input/（开跑前手动做，拍完删）。

  /** 第 1 步：点侧栏「工作流」，再点列表里的 L1（真实点击）：L1 那一行框出，画布是上一课搭完的 19 个节点（视图是存下去时的），面板留着不收 */
  'l3-open-l1': { fresh: true, viewport: VP_WIDE, before: installL1L3, after: removeL3, async run(page) {
    const r = await openL1PanelShot(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: Math.min(VP_WIDE[0], Math.ceil(r.all.x + r.all.w + 60)), height: Math.min(VP_WIDE[1], Math.ceil(r.all.y + r.all.h + 60)) }, 'l3-open-l1', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 2 步：面板开着，在 L1 的标签页上点右键「另存为」、输 L3 回车（真实的另存为，会写 workflows/L3.json，after 钩子删）：多出叫 L3 的标签页，L1 的还在；面板里 L1 和 L3 都在 */
  'l3-tab-l3': { fresh: true, viewport: VP_WIDE, before: installL1L3, after: removeL3, async run(page) {
    await openL1PanelShot(page);
    await saveAsTab(page, 'L1', 'L3');
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), l1: P.tabRect('L1'), l3: P.tabRect('L3'), rowL1: P.workflowRow('L1'), rowL3: P.workflowRow('L3'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L3\.json$/.test(r.active || '') || r.nodes !== 19 || !r.l1 || !r.l3 || !r.rowL1 || !r.rowL3 || !r.panel?.w || r.ov.length) throw new Error('另存为 L3 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L3.json')) throw new Error('另存为后服务端 workflows/ 里没有 L3.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL3.y + r.rowL3.h + 40) }, 'l3-tab-l3', [
      { kind: 'box', x: r.l3.x - 4, y: -1, w: r.l3.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL3.x + 2, y: r.rowL3.y + 2, w: r.rowL3.w - 4, h: r.rowL3.h - 4, color: C.green },
    ]);
  } },

  /** 第 3 步：布尔值 的开关关着（Full 模式） */
  'l3-bool-off': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(3), 'L3', [43], `({ node: ${N(43)}, sw: P.domRect('[data-node-id="43"] button[role=switch]') })`, { pad: 120 });
    const state = await page.evaluate(`document.querySelector('[data-node-id="43"] button[role=switch]')?.getAttribute('data-state')`);
    if (state !== 'unchecked') throw new Error('布尔值 的开关不是关着的：' + state);
    return shot(page, clip, 'l3-bool-off', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pin(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h + 26, '①', C.blue)]);
  } },

  /** 第 4 步：保存图像 的文件名前缀改成 Anima/L3 */
  'l3-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(4), 'L3', [33], `{ save: ${N(33)}, prefix: ${W(33, 'filename_prefix')} }`);
    return shot(page, clip, 'l3-filename-prefix', [...rowPin(r.prefix, '①', C.green)]);
  } },

  /** 「把图放进输入目录」那一步：输入目录的文件列表（生成的，不是文件管理器截图）。按实际放进 input/ 的 L0_00001_.png 列它的大小和修改时间 */
  'l3-input-folder': { viewport: [1400, 900], async run(page) {
    const src = join(OUTPUT_DIR, 'Anima', 'L0_00001_.png');
    const copy = join(INPUT_DIR, 'L0_00001_.png');
    if (!existsSync(copy)) throw new Error(`输入目录里没有 L0_00001_.png（${copy}）：先把 ${src} 复制过去再拍`);
    if (sha256Sync(src) !== sha256Sync(copy)) throw new Error('input/L0_00001_.png 和 output/Anima/L0_00001_.png 不是同一个文件');
    const info = statSync(copy);
    console.log(`\n  input/L0_00001_.png：${info.size} 字节，和 output/Anima/ 那张 sha256 一致`);
    const folders = Object.fromEntries(['input', 'output', 'models'].map((n) => [n, statSync(join(dirname(INPUT_DIR), n)).mtimeMs]));
    return compose(page, inputFolderHtml({ size: info.size, mtimeMs: info.mtimeMs, folders }), 1560);
  } },

  /** 第 5 步：在 空Latent图像 下面双击、输 LoadImage 回车、放下（真实的搜索框加节点）：加载图像 在 空Latent图像 正下方，输入目录里只有这一个文件时刚加上就自动选上了它 */
  'l3-load-image-added': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3Stage(4), 'L3');
    await centerOn(page, [30], { shift: [0, -230] });
    const at = await page.call('toScreen', 120, 720);
    const id = await addViaSearch(page, { x: at.x, y: at.y }, 'LoadImage', [0, 660]);
    const drop = await page.call('toScreen', 0, 660);
    await settle(page, drop.x - 220, drop.y + 260);
    const r = await rects(page, `({ node: ${N(id)}, latent: ${N(30)}, value: P.widget(${id}, 'image'), pos: app.graph._nodes.find((n) => String(n.id) === '${id}').pos.map((v) => +v.toFixed(1)), mainImage: P.domRect('[data-node-id="${id}"] [data-testid=main-image]') })`);
    const text = await page.evaluate(`document.querySelector('[data-node-id="${id}"]')?.innerText.replace(/\\s+/g, ' ')`);
    console.log(`\n  加载图像：${text}；pos ${JSON.stringify(r.pos)}`);
    if (r.value !== 'L0_00001_.png' || !/1024/.test(text) || !r.mainImage) throw new Error('刚加上的 加载图像 没有自动选上输入目录里那张图：' + JSON.stringify({ ...r, text }));
    return shot(page, cropAround(union(r.node, r.latent), { pad: 90, minW: 900, minH: 600 }, VP), 'l3-load-image-added');
  } },

  /** 第 6 步：点「图像」下拉框之后的选图面板（真实点击）：页签 全部 / 已导入 / 已生成、「上传」、搜索框、缩略图网格 */
  'l3-image-picker': { fresh: true, viewport: VP_TALL, async run(page) {
    await stage(page, l3Stage(5), 'L3');
    // 节点摆到视口上部：面板开在下拉框下面，约 640 高，要整个落在视口里（视口加高到 1250）
    await centerOn(page, [44], { vw: VP_TALL, shift: [0, -190] });
    const p = await openImagePicker(page, 44);
    if (p.menu.y + p.menu.h > VP_TALL[1]) throw new Error(`选图面板伸出视口了：${JSON.stringify(p.menu)}`);
    const pressed = await page.evaluate(`[...document.querySelectorAll('[data-testid=form-dropdown-menu] button')].filter((x) => /^(全部|已导入|已生成)$/.test(x.innerText.trim())).map((x) => x.innerText.trim() + ':' + (x.className.includes('bg-muted') ? 'on' : 'off')).join(' ')`);
    console.log(`\n  选图面板：${p.text.slice(0, 160)}；页签 ${pressed}；缩略图 ${p.imgs.length} 张`);
    return shot(page, cropAround(union(p.node, p.menu), { pad: 90, minW: 900, minH: 600 }, VP_TALL), 'l3-image-picker');
  } },

  /** 第 7 步：点「已导入」、搜 L0_00001、点那张图（真实点击）：面板关了，「图像」一栏显示 L0_00001_.png，预览底下写着 1024 × 1024 */
  'l3-load-image-picked': { fresh: true, viewport: VP_TALL, async run(page) {
    await stage(page, l3Stage(5), 'L3');
    await centerOn(page, [44], { vw: VP_TALL, shift: [0, -190] });
    await openImagePicker(page, 44);
    const picked = await pickImage(page, 'L0_00001', 'L0_00001_.png');
    const r = await rects(page, `(() => { const P = window.__shot; const n = document.querySelector('[data-node-id="44"]'); const size = [...n.querySelectorAll('*')].find((e) => e.children.length === 0 && /^1024/.test((e.innerText || '').trim())); return { node: P.nodeRect(44), row: P.domRect('[data-node-id="44"] [data-widget-name="image"]'), btn: P.domRect(${JSON.stringify(loadCombo(44))}), size: P.rect(size), sizeText: size?.innerText, value: P.widget(44, 'image'), ov: P.overlays().length }; })()`);
    if (r.value !== 'L0_00001_.png' || !r.size || !/1024/.test(r.sizeText) || r.ov) throw new Error('选完图之后 加载图像 不对：' + JSON.stringify(r));
    console.log(`\n  选图面板：点了「已导入」、搜 L0_00001、点了 ${picked}；预览底下写着 ${r.sizeText}`);
    await page.parkMouse(r.node.x - 150, r.node.y + 60);
    await page.call('nextFrame');
    return shot(page, cropAround(r.node, { pad: 100, minW: 900, minH: 600 }, VP_TALL), 'l3-load-image-picked', [pinBeside(r.row, '①', C.blue, 'left'), pin(r.size.x + r.size.w / 2, r.size.y + r.size.h + 22, '②', C.blue)]);
  } },

  /** 第 8 步：刚加的 缩放图像（像素）：缩放算法 nearest-exact、像素数量 1.00、「显示高级输入」 */
  'l3-scale-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(8), 'L3', [44, 45], `({ load: ${N(44)}, node: ${N(45)}, inn: ${S('45-in-0')}, out: ${S('45-out-0')} })`, { pad: 90 });
    const text = await page.evaluate(`document.querySelector('[data-node-id="45"]')?.innerText.replace(/\\s+/g, ' ')`);
    if (!/nearest-exact/.test(text) || !/像素数量/.test(text) || !/显示高级输入/.test(text) || /分辨率步数/.test(text)) throw new Error('刚加上的 缩放图像（像素）不对：' + text);
    console.log(`\n  缩放图像（像素）：${text}`);
    return shot(page, clip, 'l3-scale-added');
  } },

  /** 第 9 步：点「显示高级输入」（真实点击）之后多出一栏 分辨率步数 1，带一圈蓝色；按钮变成「隐藏高级输入」 */
  'l3-scale-advanced': { fresh: true, viewport: VP, async run(page) {
    const { r } = await focus(page, l3Stage(8), 'L3', [45], `({ node: ${N(45)}, adv: P.domRect('[data-node-id="45"] [data-testid=advanced-inputs-button]') })`, { pad: 110 });
    await page.click(r.adv.x + r.adv.w / 2, r.adv.y + r.adv.h / 2);
    await sleep(800);
    const left = await settle(page, r.node.x + r.node.w / 2, r.node.y + r.node.h + 140);
    await blurWidget(page);
    if (left.length) throw new Error('点「显示高级输入」之后有弹层没关：' + JSON.stringify(left));
    const a = await rects(page, `({ node: ${N(45)}, steps: ${W(45, 'resolution_steps')}, mp: ${W(45, 'megapixels')}, adv: P.domRect('[data-node-id="45"] [data-testid=advanced-inputs-button]'), advText: document.querySelector('[data-node-id="45"] [data-testid=advanced-inputs-button]')?.innerText.trim(), ring: !!document.querySelector('[data-node-id="45"] [data-widget-name="resolution_steps"] .ring'), value: document.querySelector('[data-node-id="45"] [data-widget-name="resolution_steps"] input')?.value })`);
    if (a.advText !== '隐藏高级输入' || !a.ring || a.value !== '1') throw new Error('点「显示高级输入」之后的样子不对：' + JSON.stringify(a));
    console.log(`\n  显示高级输入之后：分辨率步数 ${a.value}，带蓝圈 ${a.ring}，按钮「${a.advText}」`);
    return shot(page, cropAround(a.node, { pad: 110, minW: 900, minH: 600 }, VP), 'l3-scale-advanced', [{ kind: 'box', x: a.steps.ctrl.x - 6, y: a.steps.ctrl.y - 6, w: a.steps.ctrl.w + 12, h: a.steps.ctrl.h + 12, color: C.blue }]);
  } },

  /** 第 10 步：缩放算法 lanczos、像素数量 1.00、分辨率步数 16 */
  'l3-scale-params': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(10), 'L3', [45], `({ method: ${W(45, 'upscale_method')}, mp: ${W(45, 'megapixels')}, steps: ${W(45, 'resolution_steps')} })`, { pad: 110 });
    const vals = await rects(page, `({ method: P.widget(45, 'upscale_method'), mp: P.widget(45, 'megapixels'), steps: P.widget(45, 'resolution_steps') })`);
    if (vals.method !== 'lanczos' || vals.mp !== 1 || vals.steps !== 16) throw new Error('缩放图像（像素） 的值不对：' + JSON.stringify(vals));
    return shot(page, clip, 'l3-scale-params', [...rowPin(r.method, '①', C.green), ...rowPin(r.mp, '②', C.green), ...rowPin(r.steps, '③', C.green)]);
  } },

  /** 第 11 步：刚加的 VAE编码，在 缩放图像（像素） 右边 */
  'l3-vae-encode-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await focus(page, l3Stage(11), 'L3', [44, 45, 46], `({ load: ${N(44)}, scale: ${N(45)}, enc: ${N(46)} })`, { pad: 80 });
    console.log(`\n  VAE编码：${await page.evaluate(`document.querySelector('[data-node-id="46"]')?.innerText.replace(/\\s+/g, ' ')`)}`);
    return shot(page, clip, 'l3-vae-encode-added');
  } },

  /** 第 12–14 步：加载图像 → 缩放图像（像素）、缩放图像（像素） → VAE编码、加载VAE → VAE编码 */
  'l3-link-image-scale': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-image-scale', l3Stage(12), '44-out-0', '45-in-0', { name: 'L3' });
  } },
  'l3-link-scale-encode': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-scale-encode', l3Stage(13), '45-out-0', '46-in-0', { name: 'L3' });
  } },
  'l3-link-vae-encode': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShotL2(page, 'l3-link-vae-encode', l3Stage(14), '12-out-0', '46-in-1', { vw: VP_WIDE, extraIds: [32], name: 'L3' });
  } },
  /** 第 15 步：VAE编码 的 Latent 拖到 K采样器 的 Latent图像 上松手（真实拖动）：顶掉 空Latent图像 那条 */
  'l3-link-encode-ksampler': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-link-encode-ksampler', l3Stage(14), '46-out-0', '31-in-3', { extraIds: [30] });
    return png;
  } },

  /** 接上图生图段末的整幅画布 */
  'l3-canvas-img2img': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l3Canvas(page, l3Stage(15), 'L3');
    return shot(page, l3Clip(r), 'l3-canvas-img2img');
  } },

  /** 第 16 步：分辨率选择器、K采样器、Positive、Negative 四个节点的近景拼在一起，出图前核一遍 L1 带来的设置 */
  'l3-settings-check': { fresh: true, viewport: VP, async run(page) {
    const wf = l3Stage(16);
    const box = (w, color) => ({ kind: 'box', x: w.ctrl.x - 3, y: w.ctrl.y - 3, w: w.ctrl.w + 6, h: w.ctrl.h + 6, color });
    const st = await rects(page, `({ ratio: P.widget(34, 'aspect_ratio'), mp: P.widget(34, 'megapixels'), sampler: P.widget(31, 'sampler_name'), scheduler: P.widget(31, 'scheduler'), seed: P.widget(31, 'seed'), mode: P.widget(31, 'control_after_generate'), denoise: P.widget(31, 'denoise'), pos: String(P.widget(20, 'text')).slice(0, 24), neg: String(P.widget(21, 'text')).slice(0, 24) })`);
    const rs = await focus(page, wf, 'L3', [34], `({ node: ${N(34)}, ar: ${W(34, 'aspect_ratio')}, mp: ${W(34, 'megapixels')} })`, { pad: 80 });
    console.log(`\n  四个节点的值：${JSON.stringify(st)}`);
    const a = await shot(page, rs.clip, 'l3-settings-check', [pin(rs.r.node.x - 16, rs.r.node.y - 16, '①', C.blue), box(rs.r.ar, C.blue), box(rs.r.mp, C.blue)]);
    const ks = await focus(page, wf, 'L3', [31], `({ node: ${N(31)}, ctrl: ${valCtrl(31)}, sampler: ${W(31, 'sampler_name')}, scheduler: ${W(31, 'scheduler')}, denoise: ${W(31, 'denoise')} })`, { pad: 80 });
    const b = await shot(page, ks.clip, 'l3-settings-check', [abovePin(ks.r.ctrl, '②', C.blue), pinBeside(ks.r.sampler.row, '③', C.blue, 'left'), box(ks.r.sampler, C.blue), box(ks.r.scheduler, C.blue), box(ks.r.denoise, C.blue)]);
    const pos = await focus(page, wf, 'L3', [20], `({ node: ${N(20)}, text: ${W(20, 'text')} })`, { pad: 80 });
    const c = await shot(page, pos.clip, 'l3-settings-check', [pin(pos.r.node.x - 16, pos.r.node.y - 16, '④', C.blue), box(pos.r.text, C.blue)]);
    const neg = await focus(page, wf, 'L3', [21], `({ node: ${N(21)}, text: ${W(21, 'text')} })`, { pad: 80 });
    const d = await shot(page, neg.clip, 'l3-settings-check', [pin(neg.r.node.x - 16, neg.r.node.y - 16, '⑤', C.blue), box(neg.r.text, C.blue)]);
    return stitchGrid([a, b, c, d], 2, 24);
  } },

  /** 第 17 步：布尔值 正下方刚加的 浮点数，值 0.2 */
  'l3-float-02': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(17), 'L3', [43, 47], `({ bool: ${N(43)}, node: ${N(47)}, v: ${W(47, 'value')}, o: ${S('47-out-0')} })`, { pad: 90 });
    console.log(`\n  浮点数：${await page.evaluate(`document.querySelector('[data-node-id="47"]')?.innerText.replace(/\\s+/g, ' ')`)}；数字框里是 ${JSON.stringify(await page.evaluate(`document.querySelector('[data-node-id="47"] [data-widget-name="value"] input')?.value`))}`);
    return shot(page, clip, 'l3-float-02', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '47-out-0'))]);
  } },
  /** 第 18–21 步：第二个到第五个 浮点数 上下排着（0.3 / 0.5 / 0.7 / 1.0） */
  'l3-float-03': { fresh: true, viewport: VP, async run(page) { return columnShotL3(page, 'l3-float-03', 18); } },
  'l3-float-05': { fresh: true, viewport: VP, async run(page) { return columnShotL3(page, 'l3-float-05', 19); } },
  'l3-float-07': { fresh: true, viewport: VP, async run(page) { return columnShotL3(page, 'l3-float-07', 20); } },
  'l3-float-10': { fresh: true, viewport: VP, async run(page) { return columnShotL3(page, 'l3-float-10', 21); } },

  /** 第 22 步：刚加上的 创建列表 */
  'l3-list-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(22), 'L3', [52], `({ node: ${N(52)}, in0: ${S('52-in-0')}, in1: ${S('52-in-1')}, out: ${S('52-out-0')} })`, { pad: 120 });
    const col = await page.call('slotColor', '52-out-0');
    return shot(page, clip, 'l3-list-added', [pinNear(r.in0, -14, '①', col, 'left'), pinNear(r.in1, 14, '②', col, 'left'), dotPin(r.out, '③', col)]);
  } },
  /** 第 23–27 步：五个 浮点数 接进 创建列表（每接满一个口下面多一个，第 27 步接完 input4 又多出 input5） */
  'l3-link-02-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3(page, 'l3-link-02-list', 23, '47-out-0', 0); } },
  'l3-link-03-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3(page, 'l3-link-03-list', 24, '48-out-0', 1, '52-in-2'); } },
  'l3-link-05-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3(page, 'l3-link-05-list', 25, '49-out-0', 2, '52-in-3'); } },
  'l3-link-07-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3(page, 'l3-link-07-list', 26, '50-out-0', 3, '52-in-4'); } },
  'l3-link-10-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3(page, 'l3-link-10-list', 27, '51-out-0', 4, '52-in-5'); } },

  /** 第 28 步：把 创建列表 的「列表」拖到 K采样器 的 降噪 数字框上（真实拖动）：降噪 变成输入圆点，一条线连过来 */
  'l3-link-list-denoise': { fresh: true, viewport: VP_L2, async run(page) {
    // 创建列表 在 y 1130、K采样器 的 降噪 行在 y 330，上下隔 800 多：用 2900×1250 的视口、scale 1 两个都摆进来（1600 高的视口摆不下，起点在视口外就拖不起来）
    await stage(page, l3Stage(27), 'L3');
    await centerOn(page, [52, 31], { vw: VP_L2 });
    const a = await dragToWidget(page, '52-out-0', 31, 'denoise');
    const r = await rects(page, `({ a: ${N(52)}, b: ${N(31)}, out: ${S('52-out-0')}, inn: ${S(a.key)} })`);
    await page.parkMouse(r.b.x + 400, r.b.y + r.b.h + 80);
    await page.call('nextFrame');
    console.log(`\n  「降噪」变成输入口：${a.key}；数字框 ${a.value}`);
    if (a.combo || a.value !== null) throw new Error('松手后「降噪」还能填数字：' + JSON.stringify(a));
    return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP_L2), 'l3-link-list-denoise', [dotPin(r.out, '①', await page.call('slotColor', '52-out-0')), dotPin(r.inn, '②', await page.call('slotColor', a.key), 'left')]);
  } },

  /** 第 29 步：保存图像 往右拖开之后，加在 VAE解码 和 保存图像 之间的 图像表格 */
  'l3-grid-added': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { r, clip } = await focus(page, l3Stage(29), 'L3', [32, 53, 33], `({ dec: ${N(32)}, grid: ${N(53)}, save: ${N(33)}, inn: ${S('53-in-0')}, cols: ${W(53, 'columns')}, adv: P.domRect('[data-node-id="53"] [data-testid=advanced-inputs-button]') })`, { vw: VP_WIDE, pad: 80, minW: 1800, minH: 560 });
    const text = await page.evaluate(`document.querySelector('[data-node-id="53"]')?.innerText.replace(/\\s+/g, ' ')`);
    if (!/列数/.test(text) || !/显示高级输入/.test(text) || /单元格宽度/.test(text)) throw new Error('刚加上的图像表格不对：' + text);
    console.log(`\n  图像表格：${text}`);
    return shot(page, clip, 'l3-grid-added', [pin(r.inn.x - 24, r.inn.y - 24, '①', await page.call('slotColor', '53-in-0')), { kind: 'box', x: r.cols.ctrl.x - 2, y: r.cols.ctrl.y - 2, w: r.cols.ctrl.w + 4, h: r.cols.ctrl.h + 4, color: C.blue }, pin(r.cols.row.x - 24, r.cols.row.y + r.cols.row.h + 20, '②', C.blue), pinBeside(r.adv, '③', C.blue, 'right')]);
  } },
  /** 第 30 步：列数 3，单元格宽度 / 单元格高度 512，间距还是 4 */
  'l3-grid-params': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(30), 'L3', [53], `({ cols: ${W(53, 'columns')}, cw: ${W(53, 'cell_width')}, ch: ${W(53, 'cell_height')}, pad: ${W(53, 'padding')} })`, { minW: 760 });
    return shot(page, clip, 'l3-grid-params', [...rowPin(r.cols, '①', C.green), ...rowPin(r.cw, '②', C.green), ...rowPin(r.ch, '③', C.green)]);
  } },
  /** 第 31 步：VAE解码 → 图像表格 */
  'l3-link-decode-grid': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-decode-grid', l3Stage(31), '32-out-0', '53-in-0', { extraIds: [33], name: 'L3' });
  } },
  /** 第 32 步：图像表格 → 保存图像（真实拖动）：顶掉 VAE解码 直连的那条 */
  'l3-link-grid-save': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-link-grid-save', l3Stage(31), '53-out-0', '33-in-0', { extraIds: [32] });
    return png;
  } },
  /** denoise 五档段末的整幅画布 */
  'l3-canvas-sweep': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l3Canvas(page, l3Stage(32), 'L3');
    return shot(page, l3Clip(r), 'l3-canvas-sweep');
  } },
  /** 第 33–34 步：点「运行」真出图（五个 denoise 各一张，拼成三列两行），进度条出来时截一张；产物存成 l3-denoise-grid */
  'l3-running-sweep': { fresh: true, viewport: VP_L2, async run(page) {
    return l3RunShot(page, 'l3-running-sweep', 32, { resultId: 'l3-denoise-grid', minProgress: 0.5 });
  } },
  /** 第 35 步：实验记录本——生成扫描 denoise 五行 */
  'l3-lab-log-sweep': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 35);
    return captureLab(page, 'l3-lab-log-sweep');
  } },

  /** 第 36 步：种子改成 11（点种子框、Ctrl+A、输 11、回车，真实输入） */
  'l3-seed-11': { fresh: true, viewport: VP, async run(page) {
    return seedShot(page, 'l3-seed-11', 35, 11);
  } },
  /** 第 37–40 步：五个 浮点数 改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7（第 38 步改第二个，第 39 步改第四个，第 40 步改第五个；每张只标这一步改的那个） */
  'l3-fine-30': { fresh: true, viewport: VP, async run(page) {
    return columnShotL3(page, 'l3-fine-30', 37, FLOATS_L3, { mark: (r) => columnRowPin(r, 0, '①') });
  } },
  'l3-fine-40': { fresh: true, viewport: VP, async run(page) {
    return columnShotL3(page, 'l3-fine-40', 38, FLOATS_L3, { mark: (r) => columnRowPin(r, 1, '①') });
  } },
  'l3-fine-60': { fresh: true, viewport: VP, async run(page) {
    return columnShotL3(page, 'l3-fine-60', 39, FLOATS_L3, { mark: (r) => columnRowPin(r, 3, '①') });
  } },
  'l3-fine-70': { fresh: true, viewport: VP, async run(page) {
    return columnShotL3(page, 'l3-fine-70', 40, FLOATS_L3, { mark: (r) => columnRowPin(r, 4, '①') });
  } },
  /** 第 41–42 步：点「运行」（种子 11 的五个值），进度条出来时截一张；产物存成 l3-denoise-fine-grid */
  'l3-running-fine': { fresh: true, viewport: VP_L2, async run(page) {
    return l3RunShot(page, 'l3-running-fine', 40, { resultId: 'l3-denoise-fine-grid', minProgress: 0.5 });
  } },
  /** 第 43 步：实验记录本——最后一行点「由此扫描」再生成五行 */
  'l3-lab-log-fine': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 43);
    return captureLab(page, 'l3-lab-log-fine');
  } },

  /** 第 44 步：空Latent图像 的 Latent 拖回 K采样器 的 Latent图像（真实拖动）：顶掉 VAE编码 那条 */
  'l3-back-t2t-latent': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-back-t2t-latent', l3Stage(43), '30-out-0', '31-in-3', { extraIds: [46] });
    return png;
  } },
  /** 第 45 步：VAE解码 的 图像 拖回 保存图像（真实拖动）：顶掉 图像表格 那条 */
  'l3-back-t2t-save': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-back-t2t-save', l3Stage(44), '32-out-0', '33-in-0', { vw: VP_WIDE, extraIds: [53] });
    return png;
  } },
  /** 第 46 步：种子改回 42 */
  'l3-seed-42': { fresh: true, viewport: VP, async run(page) {
    return seedShot(page, 'l3-seed-42', 45, 42);
  } },
  /** 第 47 步：拔线（真实拖动）。左：按住 降噪 的输入圆点拖到空白处松手，弹出「搜索节点」搜索框；右：按 Esc 之后搜索框没了，降噪 的数字框回来了，显示 1.00 */
  'l3-unplug-list': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, l3Stage(46), 'L3');
    // 搜索框（约 896 × 750）弹在视口正中、和松手点无关：把 K采样器 摆到视口左边，搜索框就不盖它
    await centerOn(page, [31], { vw: VP_WIDE, shift: [-700, -200] });
    await page.call('nextFrame');
    const ks = await rects(page, `({ ks: ${N(31)}, dot: ${S('31-in-9')} })`);
    const blank = { x: ks.ks.right + 300, y: ks.ks.bottom + 100 };
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    const u = await unplugDrag(page, 31, 9, blank);
    const sb = u.search;
    if (sb.x < ks.ks.x + ks.ks.w + 20) throw new Error(`搜索框盖住了 K采样器：${JSON.stringify({ sb, ks: ks.ks })}`);
    const clipA = { x: Math.floor(ks.ks.x - 130), y: Math.floor(Math.min(ks.ks.y, sb.y) - 70), width: Math.ceil(Math.max(blank.x, sb.x + sb.w + 40) - ks.ks.x + 130), height: Math.ceil(Math.max(blank.y, sb.y + sb.h + 40) - Math.min(ks.ks.y, sb.y) + 70) };
    if (clipA.x + clipA.width > VP_WIDE[0] || clipA.y < 0) throw new Error(`搜索框伸出视口了：${JSON.stringify(sb)}`);
    const left = await shot(page, clipA, 'l3-unplug-list', [dotPin(ks.dot, '①', await page.call('slotColor', '31-in-9'), 'left'), pin(sb.x + sb.w - 24, sb.y + 22, '②', C.amber)]);
    await escapeSearch(page, { linksBefore, nodeId: 31, inputSlot: 9 });
    await page.parkMouse(ks.ks.x - 200, ks.ks.y + ks.ks.h + 200);
    await page.call('nextFrame');
    const r = await rects(page, `({ ks: ${N(31)}, row: ${W(31, 'denoise')}, value: document.querySelector('[data-node-id="31"] [data-widget-name="denoise"] input')?.value })`);
    console.log(`\n  拔掉之后 降噪：${JSON.stringify(r.value)}`);
    if (r.value !== '1.00' && r.value !== '1.0' && r.value !== '1') throw new Error('拔掉之后 降噪 的数字框没回来：' + JSON.stringify(r));
    const right = await shot(page, cropAround(ks.ks, { pad: 100, minW: 900, minH: 600 }, VP_WIDE), 'l3-unplug-list', [...rowPin(r.row, '③', C.green)]);
    return stitchPair(left, right);
  } },

  /** 第 48 步：第二个 UNet加载器，在管模型的 切换 正下方；UNet名称 下拉选 anima-aesthetic-v1.1.safetensors（真实的点选） */
  'l3-unet-aesthetic': { fresh: true, viewport: VP, async run(page) {
    const { r } = await focus(page, l3Stage(48), 'L3', [36, 54], `({ sw: ${N(36)}, node: ${N(54)}, name: ${W(54, 'unet_name')}, out: ${S('54-out-0')} })`, { pad: 90 });
    const v = await selectCombo(page, 54, 'unet_name', 'anima-aesthetic-v1.1.safetensors');
    await page.parkMouse(r.node.x - 200, r.node.y + 260);
    await page.call('nextFrame');
    console.log(`\n  UNet名称 选成 ${v}`);
    return shot(page, cropAround(union(r.sw, r.node), { pad: 90, minW: 900, minH: 600 }, VP), 'l3-unet-aesthetic', [...rowPin(r.name, '①'), dotPin(r.out, '②', await page.call('slotColor', '54-out-0'))]);
  } },
  /** 第 49 步：第二个 UNet加载器 的 模型 拖到 切换 的「为假时」（真实拖动）：顶掉 Base 直连的那条，「为真时」上 LoRA 那条还在 */
  'l3-link-aesthetic-switch': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-link-aesthetic-switch', l3Stage(48), '54-out-0', '36-in-0', { vw: VP_WIDE, extraIds: [10, 35] });
    return png;
  } },
  /** 第 50 步：点一下 布尔值 的开关（真实点击），变成开着 */
  'l3-bool-on': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3-bool-on', 49, false);
  } },
  /** 第 51–52 步：点「运行」（Turbo 8 步），进度条出来时截一张；产物存成 l3-turbo-result，和页尾 l3-turbo-draft 逐字节比 */
  'l3-running-turbo': { fresh: true, viewport: VP_L2, async run(page) {
    return l3RunShot(page, 'l3-running-turbo', 50, { resultId: 'l3-turbo-result', ref: refPng('l3b-two-stage', /^l3b-turbo-draft_.*\.png$/), minProgress: 0.3 });
  } },
  /** 第 53 步：实验记录本——「+ 新实验」一行：试稿 */
  'l3-lab-log-turbo': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 53);
    return captureLab(page, 'l3-lab-log-turbo');
  } },
  /** 第 54 步：再点一下开关，关上 */
  'l3-bool-off-aesthetic': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3-bool-off-aesthetic', 53, true, { pinText: '①', color: C.blue });
  } },
  /** 第 55 步：Positive 的「文本」框 Ctrl+A 后粘成品模板 E（真实输入） */
  'l3-positive-e': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-positive-e', 54, 20, TPL_E);
  } },
  /** 第 56 步：Negative 粘负向 E */
  'l3-negative-e': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-negative-e', 55, 21, NEG_E);
  } },
  /** 第 57–58 步：点「运行」（Aesthetic 30 步），进度条出来时截一张；产物存成 l3-aesthetic-result，和页尾 l3-aesthetic-final 逐字节比 */
  'l3-running-aesthetic': { fresh: true, viewport: VP_L2, async run(page) {
    return l3RunShot(page, 'l3-running-aesthetic', 56, { resultId: 'l3-aesthetic-result', ref: refPng('l3b-two-stage', /^l3b-aesthetic-final_.*\.png$/) });
  } },
  /** 第 59 步：实验记录本——又加「+ 新实验」一行：成品 */
  'l3-lab-log-aesthetic': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 59);
    return captureLab(page, 'l3-lab-log-aesthetic');
  } },
  /** 种子迁移段末的整幅画布 */
  'l3-canvas-seed-migrate': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l3Canvas(page, l3Stage(59), 'L3');
    return shot(page, l3Clip(r), 'l3-canvas-seed-migrate');
  } },

  /** 第 60 步：点 布尔值 的开关，开着（上面那段用 Turbo 出潜空间） */
  'l3-bool-on-refine': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3-bool-on-refine', 59, false);
  } },
  /** 第 61 步：Positive 改回模板 A */
  'l3-positive-a': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-positive-a', 60, 20, TPL_A);
  } },
  /** 第 62 步：Negative 改回官方负向 */
  'l3-negative-a': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-negative-a', 61, 21, NEG_OFFICIAL);
  } },
  /** 第 63 步：K采样器 下面双击、输 KSampler 回车、放下（真实的搜索框加节点）：第二个 K采样器 刚加上的默认值，还没有连线 */
  'l3-ksampler2-added': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3Stage(62), 'L3');
    await centerOn(page, [31], { shift: [0, -260] });
    const at = await page.call('toScreen', 1700, 430);
    const drop = await page.call('toScreen', 1529.57, 390);
    const id = await addViaSearch(page, { x: at.x, y: at.y }, 'KSampler', [1529.57, 390]);
    await settle(page, drop.x - 220, drop.y + 420);
    const r = await rects(page, `({ ks2: ${N(id)}, ks1: ${N(31)}, vals: app.graph._nodes.find((n) => String(n.id) === '${id}').widgets.map((w) => w.name + '=' + JSON.stringify(w.value)).join(' '), links: app.graph._nodes.find((n) => String(n.id) === '${id}').inputs.filter((i) => i.link != null).length, pos: app.graph._nodes.find((n) => String(n.id) === '${id}').pos.map((v) => +v.toFixed(1)), text: document.querySelector('[data-node-id="${id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  第二个 K采样器：${r.vals}；连线 ${r.links}；pos ${JSON.stringify(r.pos)}`);
    if (r.links !== 0 || !/seed=0/.test(r.vals) || !/"randomize"/.test(r.vals) || !/steps=20/.test(r.vals) || !/cfg=8/.test(r.vals)) throw new Error('刚加上的 K采样器 不是默认值或已有连线：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.ks1, r.ks2), { pad: 90, minW: 900, minH: 600 }, VP), 'l3-ksampler2-added');
  } },
  /** 第 64–65 步：上面 K采样器 的 Latent → 下面 K采样器 的 Latent图像；第二个 UNet加载器 的 模型 → 下面 K采样器 的 模型 */
  'l3-link-ks1-ks2': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-ks1-ks2', l3Stage(64), '31-out-0', '55-in-3', { name: 'L3' });
  } },
  'l3-link-aesthetic-ks2': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-aesthetic-ks2', l3Stage(65), '54-out-0', '55-in-0', { extraIds: [36], name: 'L3' });
  } },
  /** 第 66 步：种子框旁的按钮选「固定值」（真实的种子菜单）、填 42 / 30 / 4 / 0.4（真实的输入），采样器 euler、调度器 simple 核对 */
  'l3-ksampler2-params': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3Stage(63), 'L3');
    await centerOn(page, [55], { shift: [0, -40] });
    await page.call('nextFrame');
    const pre = await page.evaluate(`window.__shot.widget(55, 'control_after_generate')`);
    await selectSeedMode(page, 55, '固定值');
    await typeWidget(page, 55, 'seed', 42);
    await typeWidget(page, 55, 'steps', 30);
    await typeWidget(page, 55, 'cfg', 4, { expect: '4' });
    await typeWidget(page, 55, 'denoise', 0.4);
    const left = await settle(page, 1400, 900);
    if (left.length) throw new Error('填完参数后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ ks: ${N(55)}, ctrl: ${valCtrl(55)}, seed: ${W(55, 'seed')}, steps: ${W(55, 'steps')}, cfg: ${W(55, 'cfg')}, sampler: ${W(55, 'sampler_name')}, scheduler: ${W(55, 'scheduler')}, denoise: ${W(55, 'denoise')}, mode: P.widget(55, 'control_after_generate'), vals: [P.widget(55, 'seed'), P.widget(55, 'steps'), P.widget(55, 'cfg'), P.widget(55, 'sampler_name'), P.widget(55, 'scheduler'), P.widget(55, 'denoise')] })`);
    console.log(`\n  下面 K采样器：模式 ${pre} → ${r.mode}；${JSON.stringify(r.vals)}`);
    if (r.mode !== 'fixed' || JSON.stringify(r.vals) !== JSON.stringify([42, 30, 4, 'euler', 'simple', 0.4])) throw new Error('下面 K采样器 的参数不对：' + JSON.stringify(r));
    return shot(page, cropAround(r.ks, { pad: 110, minW: 900, minH: 600 }, VP), 'l3-ksampler2-params', [abovePin(r.ctrl, '①', C.green), ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.scheduler, '④', C.green), ...rowPin(r.denoise, '⑤', C.green)]);
  } },
  /** 第 67 步：下面 K采样器 的下方加的 CLIP文本编码，改名 Positive E（编号 ① 在标题上） */
  'l3-clip-positive-e': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(67), 'L3', [55, 56], `({ ks: ${N(55)}, node: ${N(56)}, title: P.titleRect(56), text: ${W(56, 'text')} })`, { pad: 80 });
    return shot(page, clip, 'l3-clip-positive-e', [pin(r.title.x - 16, r.title.y - 4, '①', C.blue)]);
  } },
  /** 第 68 步：成品模板 E 粘进 Positive E（真实输入） */
  'l3-positive-e-text': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-positive-e-text', 67, 56, TPL_E, { selectAll: false });
  } },
  /** 第 69 步：Positive E 正下方再加一个，改名 Negative E */
  'l3-clip-negative-e': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await focus(page, l3Stage(69), 'L3', [56, 57], `({ pos: ${N(56)}, node: ${N(57)}, title: P.titleRect(57), text: ${W(57, 'text')} })`, { pad: 80 });
    return shot(page, clip, 'l3-clip-negative-e', [pin(r.title.x - 16, r.title.y - 4, '①', C.blue)]);
  } },
  /** 第 70 步：负向 E 粘进 Negative E */
  'l3-negative-e-text': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3-negative-e-text', 69, 57, NEG_E, { selectAll: false });
  } },
  /** 第 71–74 步：加载CLIP → Positive E、加载CLIP → Negative E、Positive E → 下面 K采样器 的 正面条件、Negative E → 负面条件 */
  'l3-link-clip-positive-e': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-clip-positive-e', l3Stage(71), '11-out-0', '56-in-0', { extraIds: [20, 21], name: 'L3' });
  } },
  'l3-link-clip-negative-e': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-clip-negative-e', l3Stage(72), '11-out-0', '57-in-0', { extraIds: [20, 21], name: 'L3' });
  } },
  'l3-link-positive-e-ks2': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-positive-e-ks2', l3Stage(73), '56-out-0', '55-in-1', { name: 'L3' });
  } },
  'l3-link-negative-e-ks2': { fresh: true, viewport: VP, async run(page) {
    return linkShotL2(page, 'l3-link-negative-e-ks2', l3Stage(74), '57-out-0', '55-in-2', { name: 'L3' });
  } },
  /** 第 75 步：下面 K采样器 的 Latent 拖到 VAE解码 的 Latent 上（真实拖动）：顶掉上面 K采样器 那条 */
  'l3-link-ks2-decode': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3-link-ks2-decode', l3Stage(74), '55-out-0', '32-in-0', { extraIds: [31] });
    return png;
  } },
  /** 潜空间精修段末的整幅画布 */
  'l3-canvas-refine': { fresh: true, viewport: VP_L2, async run(page) {
    const r = await l3Canvas(page, l3Stage(75), 'L3');
    return shot(page, l3Clip(r), 'l3-canvas-refine');
  } },
  /** 第 76–77 步：点「运行」（先 8 步再 30 步），下面 K采样器 在跑时截一张；产物存成 l3-latent-refine-result，和页尾 l3-latent-refine 逐字节比 */
  'l3-running-refine': { fresh: true, viewport: VP_L2, async run(page) {
    return l3RunShot(page, 'l3-running-refine', 75, { resultId: 'l3-latent-refine-result', ref: refPng('l3b-two-stage', /^l3b-latent-refine_.*\.png$/), progressNode: 55, minProgress: 0.4, extraNodes: [55] });
  } },
  /** 第 78 步：实验记录本——「+ 新实验」一行：精修 */
  'l3-lab-log-refine': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 78);
    return captureLab(page, 'l3-lab-log-refine');
  } },
  /** 第 79 步：实验记录本——点「+ 今日基线」之后多出的一张表 */
  'l3-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3(page, 79);
    return captureLab(page, 'l3-baseline');
  } },
  // ================= 03-02 步骤图（手把手课文） =================
  // 起点是学习者照 03-01 存下的 L3（l3l-stage.mjs 的 L3_LEARNER，票 17 第 2 轮存下的那份，33 个节点）。各步的工作流状态由 l3lStage(step) 给；
  // 近景用 focus（scale 1），连线用 linkShotL2 / dragLinkShotL3L / replaceLinkShot，列表那几条用 listLinkShotL3L，整幅画布 3100 宽的视口、scale 0.65。
  // 走真实路径的：侧栏「工作流」点 L3、标签页右键「另存为」L3_lora（installL3Lora / removeL3Lora 管学习者的 L3.json）、拨 布尔值、顶掉（上面 K采样器 → VAE解码、
  // LoRA → K采样器、图像表格 → 保存图像、绘制文字覆盖 → 图像表格、VAE解码 → 保存图像）、搜索框加节点（两个 LoRA加载器、每列第一个 浮点数 / 字符串、绘制文字覆盖）、
  // LoRA名称 下拉真点选、模型强度 / 浮点数 / 列数 / 前缀 Ctrl+A 输入回车、文本框 Ctrl+A 粘提示词、按住 Ctrl 点两个节点、Ctrl+B（真按键，核 mode 4 / 0）、
  // 把列表拖到 模型强度 / 文字 上变输入口、拔线（Esc 之后数字框回来）、往 创建列表 接线、拖 图像表格 和 保存图像 的标题栏往右挪。
  // 真出图七次走 Run 栏「运行」（l3lRunShot：四张 Ctrl+B 单图用 mode 4 摆忽略状态，产物 output/Anima/L3_lora_0000N_.png，拍完删），四张单图和 API 直出的参照
  // （figures-out/coldrun/l3lxx/refs/，refs19.py 出的，不入库）逐字节比，prompt 里 K采样器 的 模型 来源按 expect 核；三格和页尾 l3-lora-strength 逐格缩 512 比、
  // 四宫格四格和四张单图比（compare 脚本不入库，结果记在票 19 Comments）。实验记录本五张逐张累积（labL3L）。
  // 输入图：L3 里 加载图像 的 L0_00001_.png 要在服务端 input/ 里（开跑前手动从 output/Anima/ 复制，拍完删），否则节点上显示「图像加载失败」。
  // l3l-lora-dropdown 是多拍的（不在课文里）：第二个 LoRA加载器 的 LoRA名称 下拉打开的样子，四个文件都在、Maya 排第一。

  /** 第 1 步：点侧栏「工作流」，再点列表里的 L3（真实点击）：L3 那一行框出，画布是上一课存下时的样子（33 个节点），面板留着不收 */
  'l3l-open-l3': { fresh: true, viewport: VP_WIDE, before: installL3Lora, after: removeL3Lora, async run(page) {
    const r = await openL1PanelShot(page, { name: 'L3', nodes: 33 });
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: Math.min(VP_WIDE[0], Math.ceil(r.all.x + r.all.w + 60)), height: Math.min(VP_WIDE[1], Math.ceil(r.all.y + r.all.h + 60)) }, 'l3l-open-l3', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 2 步：面板开着，在 L3 的标签页上点右键「另存为」、输 L3_lora 回车（真实的另存为，会写 workflows/L3_lora.json，after 钩子删）：多出叫 L3_lora 的标签页，L3 的还在；面板里两行都在 */
  'l3l-tab-l3lora': { fresh: true, viewport: VP_WIDE, before: installL3Lora, after: removeL3Lora, async run(page) {
    await openL1PanelShot(page, { name: 'L3', nodes: 33 });
    await saveAsTab(page, 'L3', 'L3_lora');
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), t3: P.tabRect('L3'), t3l: P.tabRect('L3_lora'), rowL3: P.workflowRow('L3'), rowL3l: P.workflowRow('L3_lora'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L3_lora\.json$/.test(r.active || '') || r.nodes !== 33 || !r.t3 || !r.t3l || !r.rowL3 || !r.rowL3l || !r.panel?.w || r.ov.length) throw new Error('另存为 L3_lora 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L3_lora.json') || !wf.includes('L3.json')) throw new Error('另存为后服务端 workflows/ 里没有 L3.json / L3_lora.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL3l.y + r.rowL3l.h + 40) }, 'l3l-tab-l3lora', [
      { kind: 'box', x: r.t3l.x - 4, y: -1, w: r.t3l.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL3.x + 2, y: r.rowL3.y + 2, w: r.rowL3.w - 4, h: r.rowL3.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL3l.x + 2, y: r.rowL3l.y + 2, w: r.rowL3l.w - 4, h: r.rowL3l.h - 4, color: C.green },
    ]);
  } },

  /** 第 3 步：点一下 布尔值 的开关，开着 → 关着（真实点击） */
  'l3l-bool-off': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3l-bool-off', l3lStage(2), true, { pinText: '①', color: C.blue });
  } },

  /** 第 4 步：上面 K采样器 的 Latent 拖到 VAE解码 的 Latent 上（真实拖动）：顶掉 下面 K采样器 那条 */
  'l3l-link-ks1-decode': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3l-link-ks1-decode', l3lStage(3), '31-out-0', '32-in-0', { extraIds: [55], name: 'L3_lora' });
    return png;
  } },

  /** 第 5 步：保存图像 的文件名前缀改成 Anima/L3_lora（点进去、Ctrl+A、输入、回车） */
  'l3l-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(4), 'L3_lora');
    await centerOn(page, [33]);
    await page.call('nextFrame');
    await typeWidget(page, 33, 'filename_prefix', PREFIX_L3L);
    const left = await settle(page, 1400, 900);
    if (left.length) throw new Error('填完前缀后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ node: ${N(33)}, prefix: ${W(33, 'filename_prefix')}, value: P.widget(33, 'filename_prefix') })`);
    console.log(`\n  文件名前缀：${r.value}`);
    return shot(page, cropAround(r.node, { pad: 100, minW: 900, minH: 600 }, VP), 'l3l-filename-prefix', [...rowPin(r.prefix, '①', C.green)]);
  } },

  /** 第 6 步：Positive 粘带两个触发词的那句（真实输入） */
  'l3l-positive-both': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3l-positive-both', l3lStage(5), 20, PROMPT_BOTH);
  } },
  /** 第 7 步：Negative 粘负向 E */
  'l3l-negative-e': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3l-negative-e', l3lStage(6), 21, NEG_E);
  } },

  /** 第 8 步：分辨率选择器、K采样器（种子 42 铅笔、euler / simple / 降噪 1.00）、空Latent图像 → K采样器 的 Latent 三张近景拼在一起 */
  'l3l-settings-check': { fresh: true, viewport: VP, async run(page) {
    const wf = l3lStage(8);
    const box = (w, color) => ({ kind: 'box', x: w.ctrl.x - 3, y: w.ctrl.y - 3, w: w.ctrl.w + 6, h: w.ctrl.h + 6, color });
    const rs = await focus(page, wf, 'L3_lora', [34], `({ ar: ${W(34, 'aspect_ratio')} })`, { pad: 80 });
    const st = await rects(page, `({ ratio: P.widget(34, 'aspect_ratio'), mp: P.widget(34, 'megapixels'), sampler: P.widget(31, 'sampler_name'), scheduler: P.widget(31, 'scheduler'), seed: P.widget(31, 'seed'), mode: P.widget(31, 'control_after_generate'), denoise: P.widget(31, 'denoise'), latentFrom: app.graph.links.get(app.graph._nodes.find((n) => String(n.id) === '31').inputs[3].link)?.origin_id })`);
    console.log(`\n  三个节点的值：${JSON.stringify(st)}`);
    if (st.ratio !== '1:1 (Square)' || st.sampler !== 'euler' || st.scheduler !== 'simple' || st.seed !== 42 || st.mode !== 'fixed' || Number(st.denoise) !== 1 || String(st.latentFrom) !== '30') throw new Error('第 8 步要核的值不对：' + JSON.stringify(st));
    const a = await shot(page, rs.clip, 'l3l-settings-check', [{ kind: 'box', x: rs.r.ar.ctrl.x - 3, y: rs.r.ar.ctrl.y - 3, w: rs.r.ar.ctrl.w + 6, h: rs.r.ar.ctrl.h + 6, color: C.blue }, pinBeside(rs.r.ar.ctrl, '①', C.blue, 'right')]);
    const ks = await focus(page, wf, 'L3_lora', [31], `({ ctrl: ${valCtrl(31)}, sampler: ${W(31, 'sampler_name')}, scheduler: ${W(31, 'scheduler')}, denoise: ${W(31, 'denoise')} })`, { pad: 80 });
    const b = await shot(page, ks.clip, 'l3l-settings-check', [abovePin(ks.r.ctrl, '②', C.blue), box(ks.r.sampler, C.blue), box(ks.r.scheduler, C.blue), box(ks.r.denoise, C.blue), pinBeside(ks.r.denoise.ctrl, '③', C.blue, 'right')]);
    // 空Latent图像 和 K采样器 隔着 1500：缩到 0.65 两个都进画面
    const lk = await focus(page, wf, 'L3_lora', [30, 31], `({ a: ${N(30)}, b: ${N(31)}, out: ${S('30-out-0')}, inn: ${S('31-in-3')} })`, { scale: 0.65, pad: 80, minW: 1200 });
    const c = await shot(page, lk.clip, 'l3l-settings-check', [dotPin(lk.r.out, '④', await page.call('slotColor', '30-out-0')), dotPin(lk.r.inn, '④', await page.call('slotColor', '30-out-0'), 'left')]);
    return stitchGrid([a, b, c], 2, 24);
  } },

  /** 「放 LoRA 文件」那一段：models\\loras\\ 的文件列表（生成的，不是文件管理器截图）。按实际放的四个文件列大小和修改时间，新放的两个框出 */
  'l3l-loras-folder': { viewport: [1400, 900], async run(page) {
    const dir = join(LORA_DIR);
    const names = ['Maya-A1_v1.safetensors', 'anima-greg-rutkowski-style.safetensors', 'anima-highres-aesthetic-boost.safetensors', 'anima-turbo-lora-v0.2.safetensors'];
    for (const n of names) if (!existsSync(join(dir, n))) throw new Error(`models/loras/ 里没有 ${n}`);
    const files = names.map((n) => { const s = statSync(join(dir, n)); return { name: n, size: s.size, mtimeMs: s.mtimeMs }; });
    console.log(`\n  loras/：${files.map((f) => `${f.name} ${(f.size / 1048576).toFixed(1)} MB`).join('，')}`);
    return compose(page, lorasFolderHtml({ files, folders: Object.fromEntries(['loras', 'diffusion_models', 'vae', 'text_encoders'].map((n) => [n, statSync(join(dirname(dir), n)).mtimeMs])) }), 1560);
  } },

  /** 第 9 步：在 VAE解码 右下方双击、输 LoraLoaderModelOnly 回车、放下（真实的搜索框加节点），LoRA名称 下拉真点选 anima-greg-rutkowski-style.safetensors */
  'l3l-lora-style-added': { fresh: true, viewport: VP, async run(page) {
    const id = await addLoraViaSearch(page, 8, [2200, 240], STYLE_LORA, [2450, 450]);
    const r = await rects(page, `({ node: ${N(id)}, dec: ${N(32)}, name: ${W(id, 'lora_name')}, strength: ${W(id, 'strength_model')}, value: P.widget(${id}, 'strength_model'), in: ${S(`${id}-in-0`)}, out: ${S(`${id}-out-0`)}, text: document.querySelector('[data-node-id="${id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  LoRA加载器：${r.text}；模型强度 ${r.value}`);
    if (r.value !== 1 && r.value !== '1.0') throw new Error('刚加上的 LoRA加载器 模型强度 不是 1.00：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.node, r.dec), { pad: 90, minW: 900, minH: 600 }, VP), 'l3l-lora-style-added', [...rowPin(r.name, '①'), ...rowPin(r.strength, '②')]);
  } },

  /** 第 10 步：模型强度 的数字框点一下、Ctrl+A、输 0.8、回车（真实输入） */
  'l3l-lora-style-08': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(9), 'L3_lora');
    await centerOn(page, [58], { shift: [0, -60] });
    await page.call('nextFrame');
    const before = await page.evaluate(`window.__shot.widget(58, 'strength_model')`);
    await typeWidget(page, 58, 'strength_model', 0.8);
    const left = await settle(page, 1400, 900);
    if (left.length) throw new Error('填完 模型强度 后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ node: ${N(58)}, strength: ${W(58, 'strength_model')}, shown: document.querySelector('[data-node-id="58"] [data-widget-name="strength_model"] input')?.value, value: P.widget(58, 'strength_model') })`);
    console.log(`\n  模型强度 ${before} → ${r.value}，数字框显示 ${r.shown}`);
    if (r.shown !== '0.80') throw new Error('模型强度 的数字框没显示 0.80：' + JSON.stringify(r));
    return shot(page, cropAround(r.node, { pad: 110, minW: 900, minH: 600 }, VP), 'l3l-lora-style-08', [...rowPin(r.strength, '①', C.green)]);
  } },

  /** 第 11 步：在它下面的空白处双击、再加一个 LoRA加载器（真实的搜索框加节点），LoRA名称 真点选 Maya-A1_v1.safetensors，模型强度 保持 1.00 */
  'l3l-lora-char-added': { fresh: true, viewport: VP, async run(page) {
    const id = await addLoraViaSearch(page, 10, [2200, 400], CHAR_LORA, [2450, 620]);
    const r = await rects(page, `({ top: ${N(58)}, node: ${N(id)}, name: ${W(id, 'lora_name')}, strength: ${W(id, 'strength_model')}, value: P.widget(${id}, 'strength_model'), topStrength: document.querySelector('[data-node-id="58"] [data-widget-name="strength_model"] input')?.value })`);
    console.log(`\n  第二个 LoRA加载器：LoRA名称 ${await page.evaluate(`window.__shot.widget(${id}, 'lora_name')`)}，模型强度 ${r.value}；上面那个 ${r.topStrength}`);
    if (r.value !== 1 && r.value !== '1.0') throw new Error('第二个 LoRA加载器 的 模型强度 不是 1.00：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.top, r.node), { pad: 100, minW: 900, minH: 600 }, VP), 'l3l-lora-char-added', [...rowPin(r.name, '①'), ...rowPin(r.strength, '②')]);
  } },

  /** 多拍的（不在课文里）：第二个 LoRA加载器 刚加上、LoRA名称 下拉打开的样子（四个文件，Maya 排第一） */
  'l3l-lora-dropdown': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(10), 'L3_lora');
    await placeGraphAt(page, [2200, 400], [600, 380]);
    const at = await page.call('toScreen', 2450, 620);
    const id = await addViaSearch(page, { x: at.x, y: at.y }, 'LoraLoaderModelOnly', [2200, 400]);
    await settle(page, at.x + 200, at.y + 260);
    const b = await rects(page, `({ btn: P.center('[data-node-id="${id}"] [data-widget-name="lora_name"] button[role=combobox]'), node: ${N(id)} })`);
    await page.click(b.btn.x, b.btn.y);
    const pop = await page.call('waitOverlay', 'Maya-A1_v1', 5000);
    if (!pop) throw new Error('点 LoRA名称 下拉框后没有列表：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(b.btn.x - 260, b.btn.y + 60);
    await page.call('nextFrame');
    const r = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); return { wrap: P.rect(w), opts: [...w.querySelectorAll('[role=option]')].map((e) => P.rect(e)), texts: [...w.querySelectorAll('[role=option]')].map((e) => e.innerText.trim()) }; })()`);
    const png = await shot(page, cropAround(union(r.node, r.wrap), { pad: 90, minW: 900, minH: 600 }, VP), 'l3l-lora-dropdown', r.opts.map((o) => ({ kind: 'box', x: o.x - 2, y: o.y - 2, w: o.w + 4, h: o.h + 4, color: C.blue })));
    await page.key('Escape');
    await sleep(500);
    const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
    if (left.length) throw new Error('Escape 之后下拉没关：' + JSON.stringify(left));
    console.log(`\n  下拉里的文件：${r.texts.join(' | ')}`);
    return png;
  } },

  /** 第 12 步：切换 的输出拖到上面 LoRA加载器 的 模型 上（真实拖动，空输入口）：切换 的输出接着两处 */
  'l3l-link-switch-lora1': { fresh: true, viewport: VP, async run(page) {
    return dragLinkShotL3L(page, 'l3l-link-switch-lora1', 11, '36-out-0', '58-in-0', { extraIds: [31], outLinks: 2 });
  } },
  /** 第 13 步：上面 LoRA加载器 的 模型 拖到下面那个的 模型 上 */
  'l3l-link-lora1-lora2': { fresh: true, viewport: VP, async run(page) {
    return dragLinkShotL3L(page, 'l3l-link-lora1-lora2', 12, '58-out-0', '59-in-0', { extraIds: [] });
  } },
  /** 第 14 步：下面 LoRA加载器 的 模型 拖到 K采样器 的 模型 上（真实拖动）：顶掉 切换 直连的那条 */
  'l3l-link-lora2-ksampler': { fresh: true, viewport: VP, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3l-link-lora2-ksampler', l3lStage(13), '59-out-0', '31-in-0', { extraIds: [36, 58], name: 'L3_lora' });
    return png;
  } },
  /** 串上两个 LoRA 段末的整幅画布 */
  'l3l-canvas-chain': { fresh: true, viewport: VP_L3L, async run(page) {
    const r = await l3lCanvas(page, l3lStage(14));
    return shot(page, l3lClip(r), 'l3l-canvas-chain');
  } },

  /** 第 15 步：点一下上面那个的标题栏，按住 Ctrl 再点下面那个（真实的 Ctrl 点选）：两个都白边 + 外围虚线框，右侧面板「选中了 2 个节点」 */
  'l3l-select-two': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(14), 'L3_lora', { panel: true });
    await centerOn(page, [58, 59], { shift: [-330, 0] });
    await blurWidget(page);
    await page.call('nextFrame');
    await selectThree(page, [58, 59]);
    const r = await rects(page, `({ a: ${N(58)}, b: ${N(59)}, sel: Object.keys(app.canvas.selected_nodes || {}).map(String).sort(), panel: P.rightPanelRect(), note: P.textRect(/选中了 \\d+ 个节点/) })`);
    const noteText = r.note?.text || '';
    if (JSON.stringify(r.sel) !== JSON.stringify(['58', '59']) || !r.note || !/选中了 2 个节点/.test(noteText) || !r.panel?.w) throw new Error('Ctrl 点选两个之后的样子不对：' + JSON.stringify(r));
    await page.parkMouse(r.a.x - 120, r.a.y + 300);
    await page.call('nextFrame');
    console.log(`\n  右侧面板：${noteText}`);
    return shot(page, cropAround(union(r.a, r.b, r.panel), { pad: 40, minW: 1200, minH: 600 }, VP), 'l3l-select-two', [pin(r.a.x + r.a.w + 20, r.a.y - 18, '①'), pin(r.b.x + r.b.w + 20, r.b.y - 18, '②'), { kind: 'box', x: r.note.x - 10, y: r.note.y - 8, w: r.note.w + 20, h: r.note.h + 16, color: C.amber }]);
  } },

  /** 第 16 步：按 Ctrl+B（真按键）：两个都忽略（mode 4，暗了一半、Bypassed 角标） */
  'l3l-bypassed-both': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-bypassed-both', 14, { select: [58, 59], expect: { 58: 4, 59: 4 }, badges: [58, 59] }, (r) => [pin(r.a.x - 16, r.a.y - 16, '①'), pin(r.b.x - 16, r.b.y - 16, '②')]);
  } },
  /** 第 17–18 步：点「运行」（两个都忽略），进度条出来时截一张；产物存成 l3l-result-none，和 API 直出的参照 none.png 逐字节比，prompt 里 K采样器 的 模型 来自 切换 */
  'l3l-running-none': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-none', 16, { resultId: 'l3l-result-none', ref: l3lRef('none'), expect: { links: [['31', 'model', '36']], absent: ['58', '59'] } });
  } },
  /** 第 19 步：点上面那个的标题栏，按 Ctrl+B（真按键）：上面恢复（mode 0），下面还暗着 */
  'l3l-bypassed-char': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-bypassed-char', 18, { select: [58], expect: { 58: 0, 59: 4 }, badges: [59] }, (r) => [pin(r.a.x - 16, r.a.y - 16, '①'), pin(r.b.x - 16, r.b.y - 16, '②')]);
  } },
  /** 第 20–21 步：点「运行」（只挂风格），产物存成 l3l-result-style，和参照 style08.png 逐字节比，模型来自 风格 LoRA加载器 */
  'l3l-running-style': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-style', 19, { resultId: 'l3l-result-style', ref: l3lRef('style08'), expect: { links: [['31', 'model', '58']], absent: ['59'] }, extraNodes: [58] });
  } },
  /** 第 22 步：点上面那个的标题栏，按 Ctrl+B：上面又暗了，两个都忽略 */
  'l3l-bypassed-both-2': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-bypassed-both-2', 21, { select: [58], expect: { 58: 4, 59: 4 }, badges: [58, 59] }, (r) => [pin(r.a.x - 16, r.a.y - 16, '①'), pin(r.b.x - 16, r.b.y - 16, '②')]);
  } },
  /** 第 23 步：点下面那个的标题栏，按 Ctrl+B：下面恢复，只有上面暗着 */
  'l3l-bypassed-style': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-bypassed-style', 22, { select: [59], expect: { 58: 4, 59: 0 }, badges: [58] }, (r) => [pin(r.a.x - 16, r.a.y - 16, '①'), pin(r.b.x - 16, r.b.y - 16, '②')]);
  } },
  /** 第 24–25 步：点「运行」（只挂角色），产物存成 l3l-result-char，和参照 char10.png 逐字节比，模型来自 角色 LoRA加载器 */
  'l3l-running-char': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-char', 23, { resultId: 'l3l-result-char', ref: l3lRef('char10'), expect: { links: [['31', 'model', '59']], absent: ['58'] }, extraNodes: [59] });
  } },
  /** 第 26 步：点上面那个的标题栏，按 Ctrl+B：都亮回来了 */
  'l3l-restored-both': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-restored-both', 25, { select: [58], expect: { 58: 0, 59: 0 }, badges: [] }, (r) => [pin(r.a.x - 16, r.a.y - 16, '①'), pin(r.b.x - 16, r.b.y - 16, '②')]);
  } },
  /** 第 27–28 步：点「运行」（都挂），产物存成 l3l-result-both，和参照 both.png 逐字节比，模型来自 角色 LoRA加载器（风格 → 角色 → K采样器） */
  'l3l-running-both': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-both', 26, { resultId: 'l3l-result-both', ref: l3lRef('both'), expect: { links: [['31', 'model', '59'], ['59', 'model', '58']] }, extraNodes: [58, 59] });
  } },
  /** 第 29 步：实验记录本——生成扫描 模型 / LoRA（强度）四行（取值一行一个） */
  'l3l-lab-log-four': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3L(page, 29);
    return captureLab(page, 'l3l-lab-log-four');
  } },

  /** 第 30 步：Positive 换回只有风格的那句 */
  'l3l-positive-style': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3l-positive-style', l3lStage(29), 20, PROMPT_STYLE);
  } },
  /** 第 31 步：在两个 LoRA加载器 下面双击、输 PrimitiveFloat 回车、放到下面那个正下方（真实的搜索框加节点），值 输 0.6 */
  'l3l-float-06': { fresh: true, viewport: VP, async run(page) {
    return addValueNodeShot(page, 'l3l-float-06', 30, 'PrimitiveFloat', [2200, 600], 0.6, { above: 59, atGraph: [2450, 700] });
  } },
  /** 第 32–33 步：第二个、第三个 浮点数 上下排着（0.8 / 1.0） */
  'l3l-float-08': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-float-08', 32, FLOATS_SWEEP); } },
  'l3l-float-10': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-float-10', 33, FLOATS_SWEEP); } },
  /** 第 34 步：刚加的 创建列表，在三个 浮点数 右边 */
  'l3l-list-strength': { fresh: true, viewport: VP, async run(page) {
    return listAddedShot(page, 'l3l-list-strength', 34, 63, [60, 61, 62]);
  } },
  /** 第 35–36 步：0.6 → input0、0.8 → input1（真实拖动，核对口数）；第 37 步：1.0 → input2 */
  'l3l-link-06-list': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-link-06-list', 34, '60-out-0', 63, 0, 2, null); } },
  'l3l-link-08-list': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-link-08-list', 35, '61-out-0', 63, 1, 3, '63-in-2'); } },
  'l3l-link-10-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-link-10-list', 37, '62-out-0', 63, 2, '63-in-3'); } },
  /** 第 38 步：把 创建列表 的「列表」拖到 风格 LoRA 的 模型强度 数字框上（真实拖动）：数字框变成输入圆点 */
  'l3l-link-list-strength': { fresh: true, viewport: VP, async run(page) {
    return dragToWidgetShot(page, 'l3l-link-list-strength', 37, 63, 58, 'strength_model');
  } },
  /** 第 39 步：点下面那个的标题栏，按 Ctrl+B（真按键）：角色 LoRA 忽略，上面亮着、模型强度 是接着列表的输入圆点 */
  'l3l-bypassed-char-2': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-bypassed-char-2', 38, { select: [59], expect: { 58: 0, 59: 4 }, badges: [59] }, (r) => [dotPin(r.strength, '①', r.color, 'left'), pin(r.b.x - 16, r.b.y - 16, '②')], { extra: `strength: ${S('58-in-2')}` });
  } },
  /** 第 40 步：图像表格 的 图像 拖到 保存图像 的 图片 上（真实拖动）：顶掉 VAE解码 直连的那条 */
  'l3l-link-grid-save': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3l-link-grid-save', l3lStage(39), '53-out-0', '33-in-0', { vw: VP_WIDE, extraIds: [32], name: 'L3_lora' });
    return png;
  } },
  /** 扫强度段末的整幅画布 */
  'l3l-canvas-sweep': { fresh: true, viewport: VP_L3L, async run(page) {
    const r = await l3lCanvas(page, l3lStage(40));
    return shot(page, l3lClip(r), 'l3l-canvas-sweep');
  } },
  /** 第 41–42 步：点「运行」（三个强度各一张，拼成一行三格），进度条出来时截一张；产物存成 l3l-strength-grid（三格和页尾 l3-lora-strength 比，办法见票 19 Comments） */
  'l3l-running-sweep': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-sweep', 40, { resultId: 'l3l-strength-grid', progressNode: 31, minProgress: 0.5, expect: { links: [['31', 'model', '58'], ['58', 'strength_model', '63']], absent: ['59'], bool: false }, extraNodes: [58] });
  } },
  /** 第 43 步：实验记录本——生成扫描三行 */
  'l3l-lab-log-strength': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3L(page, 43);
    return captureLab(page, 'l3l-lab-log-strength');
  } },
  /** 第 44 步：点一下 布尔值 的开关，关 → 开 */
  'l3l-bool-on': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3l-bool-on', l3lStage(43), false);
  } },
  /** 第 45–46 步：点「运行」（Turbo 8 步，三格），进度条出来时截一张；产物存成 l3l-turbo-grid（没有参照，本票出的就是参照） */
  'l3l-running-turbo-grid': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-turbo-grid', 44, { resultId: 'l3l-turbo-grid', progressNode: 31, minProgress: 0.2, expect: { links: [['31', 'model', '58'], ['58', 'strength_model', '63']], absent: ['59'], bool: true }, extraNodes: [58] });
  } },
  /** 第 47 步：实验记录本——强度三行的最后一行点「由此扫描」，再生成三行（steps 8、cfg 1） */
  'l3l-lab-log-turbo': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3L(page, 47);
    return captureLab(page, 'l3l-lab-log-turbo');
  } },
  /** 第 48 步：再点一下开关，开 → 关 */
  'l3l-bool-off-2': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolL3(page, 'l3l-bool-off-2', l3lStage(47), true, { pinText: '①', color: C.blue });
  } },
  /** 第 49 步：拔线（真实拖动）。左：按住 模型强度 的输入圆点拖到空白处松手，弹出「搜索节点」搜索框；右：按 Esc 之后搜索框没了，模型强度 的数字框回来了，显示 0.80 */
  'l3l-unplug-strength': { fresh: true, viewport: VP_L2, async run(page) {
    return unplugShot(page, 'l3l-unplug-strength', 48, 58, { pair: true });
  } },
  /** 第 50 步：模型强度 的数字框点一下、Ctrl+A、输 0.8、回车（真实输入） */
  'l3l-strength-final': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(49), 'L3_lora');
    await centerOn(page, [58], { shift: [0, -60] });
    await page.call('nextFrame');
    await typeWidget(page, 58, 'strength_model', 0.8);
    const left = await settle(page, 1400, 900);
    if (left.length) throw new Error('填完 模型强度 后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ node: ${N(58)}, strength: ${W(58, 'strength_model')}, shown: document.querySelector('[data-node-id="58"] [data-widget-name="strength_model"] input')?.value })`);
    if (r.shown !== '0.80') throw new Error('模型强度 的数字框没显示 0.80：' + JSON.stringify(r));
    return shot(page, cropAround(r.node, { pad: 110, minW: 900, minH: 600 }, VP), 'l3l-strength-final', [...rowPin(r.strength, '①', C.green)]);
  } },
  /** 第 51 步：点下面那个的标题栏，按 Ctrl+B：下面恢复，两个都亮着 */
  'l3l-restored-final': { fresh: true, viewport: VP, async run(page) {
    return loraBypassShot(page, 'l3l-restored-final', 50, { select: [59], expect: { 58: 0, 59: 0 }, badges: [] }, (r) => [pin(r.b.x - 16, r.b.y - 16, '①')]);
  } },

  /** 第 52 步：扫强度那三个 浮点数 下面再加一个，值 0（真实的搜索框加节点） */
  'l3l-g-float-1': { fresh: true, viewport: VP, async run(page) {
    return addValueNodeShot(page, 'l3l-g-float-1', 51, 'PrimitiveFloat', [2200, 930], 0, { above: 62, atGraph: [2450, 1030] });
  } },
  /** 第 53–55 步：风格那列第二到第四个 浮点数 */
  'l3l-g-float-2': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-g-float-2', 53, FLOATS_G); } },
  'l3l-g-float-3': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-g-float-3', 54, FLOATS_G); } },
  'l3l-g-float-4': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-g-float-4', 55, FLOATS_G); } },
  /** 第 56 步：第二个 创建列表，在四个 浮点数 右边、扫强度那个的下面 */
  'l3l-g-list': { fresh: true, viewport: VP, async run(page) {
    return listAddedShot(page, 'l3l-g-list', 56, 68, [64, 65, 66, 67, 63]);
  } },
  /** 第 57–60 步：四个 浮点数 接进 创建列表（前两条真实拖动） */
  'l3l-g-link-1': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-g-link-1', 56, '64-out-0', 68, 0, 2, null); } },
  'l3l-g-link-2': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-g-link-2', 57, '65-out-0', 68, 1, 3, '68-in-2'); } },
  'l3l-g-link-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-g-link-3', 59, '66-out-0', 68, 2, '68-in-3'); } },
  'l3l-g-link-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-g-link-4', 60, '67-out-0', 68, 3, '68-in-4'); } },
  /** 第 61 步：把 创建列表 的「列表」拖到 风格 LoRA 的 模型强度 数字框上（真实拖动）：数字框又变成输入圆点 */
  'l3l-g-link-strength': { fresh: true, viewport: VP, async run(page) {
    return dragToWidgetShot(page, 'l3l-g-link-strength', 60, 68, 58, 'strength_model');
  } },
  /** 第 62 步：图像表格 下面再加一列 浮点数，第一个值 0（真实的搜索框加节点） */
  'l3l-c-float-1': { fresh: true, viewport: VP, async run(page) {
    return addValueNodeShot(page, 'l3l-c-float-1', 61, 'PrimitiveFloat', [2773, 420], 0, { above: 53, atGraph: [3050, 520] });
  } },
  /** 第 63–65 步：角色那列第二到第四个 浮点数 */
  'l3l-c-float-2': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-c-float-2', 63, FLOATS_C); } },
  'l3l-c-float-3': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-c-float-3', 64, FLOATS_C); } },
  'l3l-c-float-4': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-c-float-4', 65, FLOATS_C); } },
  /** 第 66 步：第三个 创建列表 */
  'l3l-c-list': { fresh: true, viewport: VP, async run(page) {
    return listAddedShot(page, 'l3l-c-list', 66, 73, [69, 70, 71, 72]);
  } },
  /** 第 67–70 步：四个 浮点数 接进 创建列表 */
  'l3l-c-link-1': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-c-link-1', 66, '69-out-0', 73, 0, 2, null); } },
  'l3l-c-link-2': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-c-link-2', 67, '70-out-0', 73, 1, 3, '73-in-2'); } },
  'l3l-c-link-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-c-link-3', 69, '71-out-0', 73, 2, '73-in-3'); } },
  'l3l-c-link-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-c-link-4', 70, '72-out-0', 73, 3, '73-in-4'); } },
  /** 第 71 步：把 创建列表 的「列表」拖到 角色 LoRA 的 模型强度 数字框上（真实拖动） */
  'l3l-c-link-strength': { fresh: true, viewport: VP, async run(page) {
    return dragToWidgetShot(page, 'l3l-c-link-strength', 70, 73, 59, 'strength_model');
  } },
  /** 第 72 步：先把 图像表格 和 保存图像 的标题栏往右拖开（真实拖动，各 220），再在 LoRA加载器 和 图像表格 之间双击加 绘制文字覆盖（真实的搜索框加节点） */
  'l3l-overlay-added': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, l3lStage(71), 'L3_lora');
    await centerOn(page, [53, 33], { vw: VP_WIDE, shift: [0, 120] });
    await blurWidget(page);
    const pre = await rects(page, `({ grid: P.titleRect(53), save: P.titleRect(33) })`);
    for (const t of [pre.grid, pre.save]) {
      await page.drag({ x: t.x + t.w / 2, y: t.y + t.h / 2 }, { x: t.x + t.w / 2 + GRID_SHIFT, y: t.y + t.h / 2 }, { steps: 16, hold: 200 });
      await sleep(400);
    }
    const moved = JSON.parse(await page.evaluate(`JSON.stringify({ grid: app.graph._nodes.find((n) => String(n.id) === '53').pos[0], save: app.graph._nodes.find((n) => String(n.id) === '33').pos[0] })`));
    if (Math.round(moved.grid - 2773.53) !== GRID_SHIFT || Math.round(moved.save - 3691.38) !== GRID_SHIFT) throw new Error(`拖完 图像表格 / 保存图像 的位置不对：${JSON.stringify(moved)}`);
    await settle(page, 1400, 950);
    await placeGraphAt(page, [2530, 110], [420, 260]);
    const at = await page.call('toScreen', 2700, 520);
    const id = await addViaSearch(page, { x: at.x, y: at.y }, 'TextOverlay', [2530, 110]);
    await settle(page, at.x - 100, at.y + 330);
    const r = await rects(page, `({ node: ${N(id)}, inn: ${S(`${id}-in-0`)}, out: ${S(`${id}-out-0`)}, text: ${W(id, 'text')}, font: ${W(id, 'font_size')}, pos: ${W(id, 'position')}, align: ${W(id, 'align')}, outline: P.widget(${id}, 'outline'), color: P.widget(${id}, 'color'), full: document.querySelector('[data-node-id="${id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  绘制文字覆盖：${r.full}`);
    if (!r.font?.ctrl || !/字体大小/.test(r.full) || !/top/.test(r.full) || !/left/.test(r.full) || r.outline !== true || r.color !== '#ffffff') throw new Error('刚加上的 绘制文字覆盖 不对：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.node, r.inn, r.out), { pad: 110, minW: 900, minH: 600 }, VP_WIDE), 'l3l-overlay-added');
  } },
  /** 第 73 步：VAE解码 的 图像 再拖一条到 绘制文字覆盖 的 图像 上（真实拖动）：VAE解码 的输出接着两处 */
  'l3l-link-decode-overlay': { fresh: true, viewport: VP_WIDE, async run(page) {
    return dragLinkShotL3L(page, 'l3l-link-decode-overlay', 72, '32-out-0', '74-in-0', { vw: VP_WIDE, extraIds: [53], outLinks: 2 });
  } },
  /** 第 74 步：绘制文字覆盖 的 图像 拖到 图像表格 的 图像 上（真实拖动）：顶掉 VAE解码 直连的那条 */
  'l3l-link-overlay-grid': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3l-link-overlay-grid', l3lStage(73), '74-out-0', '53-in-0', { vw: VP_WIDE, extraIds: [32], name: 'L3_lora' });
    return png;
  } },
  /** 第 75 步：角色那列 浮点数 下面加一个 字符串，值输 none（真实的搜索框加节点 + 输入） */
  'l3l-label-1': { fresh: true, viewport: VP, async run(page) {
    return addValueNodeShot(page, 'l3l-label-1', 74, 'PrimitiveString', [2773, 900], 'none', { above: 72, atGraph: [3060, 1000] });
  } },
  /** 第 76–78 步：第二到第四个 字符串 */
  'l3l-label-2': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-label-2', 76, STRINGS_L3L); } },
  'l3l-label-3': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-label-3', 77, STRINGS_L3L); } },
  'l3l-label-4': { fresh: true, viewport: VP, async run(page) { return columnShotL3L(page, 'l3l-label-4', 78, STRINGS_L3L); } },
  /** 第 79 步：标签的 创建列表 */
  'l3l-label-list': { fresh: true, viewport: VP, async run(page) {
    return listAddedShot(page, 'l3l-label-list', 79, 79, [75, 76, 77, 78]);
  } },
  /** 第 80–83 步：四个 字符串 接进 创建列表 */
  'l3l-label-link-1': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-label-link-1', 79, '75-out-0', 79, 0, 2, null); } },
  'l3l-label-link-2': { fresh: true, viewport: VP, async run(page) { return dragListLinkL3L(page, 'l3l-label-link-2', 80, '76-out-0', 79, 1, 3, '79-in-2'); } },
  'l3l-label-link-3': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-label-link-3', 82, '77-out-0', 79, 2, '79-in-3'); } },
  'l3l-label-link-4': { fresh: true, viewport: VP, async run(page) { return listLinkShotL3L(page, 'l3l-label-link-4', 83, '78-out-0', 79, 3, '79-in-4'); } },
  /** 第 84 步：把 创建列表 的「列表」拖到 绘制文字覆盖 的「文字」框上（真实拖动）：「文字」变成输入圆点 */
  'l3l-link-list-text': { fresh: true, viewport: VP_L2, async run(page) {
    return dragToWidgetShot(page, 'l3l-link-list-text', 83, 79, 74, 'text', { vw: VP_L2 });
  } },
  /** 第 85 步：图像表格 的 列数 点一下、Ctrl+A、输 2、回车（真实输入） */
  'l3l-grid-cols-2': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l3lStage(84), 'L3_lora');
    await centerOn(page, [53]);
    await page.call('nextFrame');
    await typeWidget(page, 53, 'columns', 2, { expect: '2' });
    const left = await settle(page, 1400, 900);
    if (left.length) throw new Error('填完 列数 后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ node: ${N(53)}, cols: ${W(53, 'columns')}, cw: ${W(53, 'cell_width')}, ch: ${W(53, 'cell_height')}, vals: [P.widget(53, 'columns'), P.widget(53, 'cell_width'), P.widget(53, 'cell_height')] })`);
    if (JSON.stringify(r.vals) !== JSON.stringify([2, 512, 512])) throw new Error('图像表格 的值不对：' + JSON.stringify(r));
    return shot(page, cropAround(r.node, { pad: 110, minW: 900, minH: 600 }, VP), 'l3l-grid-cols-2', [...rowPin(r.cols, '①', C.green)]);
  } },
  /** 练习段（出图前）的整幅画布 */
  'l3l-canvas-grid': { fresh: true, viewport: VP_L3L, async run(page) {
    const r = await l3lCanvas(page, l3lStage(85));
    return shot(page, l3lClip(r), 'l3l-canvas-grid');
  } },
  /** 第 86 步：Positive 换回带两个触发词的那句（真实输入）——不换回去四宫格的角色格出不来 Maya 的脸、都不挂那格也不是第 18 步那张（真出图核出来的） */
  'l3l-positive-back': { fresh: true, viewport: VP, async run(page) {
    return pasteShot(page, 'l3l-positive-back', l3lStage(85), 20, PROMPT_BOTH);
  } },
  /** 第 87–88 步：点「运行」（两个列表按位置配对，四张拼成两行两列，带英文标签），进度条出来时截一张（K采样器 在跑时，LoRA加载器 不报进度）；产物存成 l3-lora-grid（课文里原有的待补图 id） */
  'l3l-running-grid': { fresh: true, viewport: VP_L3L, async run(page) {
    return l3lRunShot(page, 'l3l-running-grid', 86, { resultId: 'l3-lora-grid', progressNode: 31, minProgress: 0.4, expect: { links: [['31', 'model', '59'], ['59', 'model', '58'], ['58', 'strength_model', '68'], ['59', 'strength_model', '73'], ['74', 'text', '79'], ['53', 'images', '74'], ['33', 'images', '53']], bool: false }, extraNodes: [58, 59] });
  } },
  /** 第 89 步：实验记录本——生成扫描又是四行，目的 一列写四宫格 */
  'l3l-lab-log-grid': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3L(page, 89);
    return captureLab(page, 'l3l-lab-log-grid');
  } },
  /** 第 90 步：拔线（真实拖动 + Esc），两幅拼：上面 LoRA加载器 的 模型强度 */
  'l3l-g-unplug': { fresh: true, viewport: VP_L2, async run(page) {
    return unplugShot(page, 'l3l-g-unplug', 89, 58, { pair: true });
  } },
  /** 第 91 步：拔线（真实拖动 + Esc）：下面 LoRA加载器 的 模型强度 数字框回来，显示 1.00 */
  'l3l-c-unplug': { fresh: true, viewport: VP_L2, async run(page) {
    return unplugShot(page, 'l3l-c-unplug', 90, 59, { pair: false, expect: '1.00' });
  } },
  /** 第 92 步：VAE解码 的 图像 拖回 保存图像 的 图片 上（真实拖动）：顶掉 图像表格 那条 */
  'l3l-back-decode-save': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { png } = await replaceLinkShot(page, 'l3l-back-decode-save', l3lStage(91), '32-out-0', '33-in-0', { vw: VP_WIDE, extraIds: [53, 74], name: 'L3_lora' });
    return png;
  } },
  /** 第 93 步：两个 LoRA加载器 的 模型强度 各一张近景拼在一起（0.80 / 1.00） */
  'l3l-strength-restored': { fresh: true, viewport: VP, async run(page) {
    const wf = l3lStage(92);
    const shown = (id) => page.evaluate(`document.querySelector('[data-node-id="${id}"] [data-widget-name="strength_model"] input')?.value`);
    const l = await focus(page, wf, 'L3_lora', [58], `({ w: ${W(58, 'strength_model')} })`, { pad: 110, minW: 760, minH: 440 });
    const a = await shot(page, l.clip, 'l3l-strength-restored', [...rowPin(l.r.w, '①')]);
    const r = await focus(page, wf, 'L3_lora', [59], `({ w: ${W(59, 'strength_model')} })`, { pad: 110, minW: 760, minH: 440 });
    const b = await shot(page, r.clip, 'l3l-strength-restored', [...rowPin(r.r.w, '②')]);
    console.log(`\n  两个 模型强度：${await shown(58)} / ${await shown(59)}`);
    if ((await shown(58)) !== '0.80' || (await shown(59)) !== '1.00') throw new Error('两个 模型强度 的数字框不对');
    return stitchPair(a, b);
  } },
  /** 第 94 步：实验记录本——点「+ 今日基线」之后多出的一张表 */
  'l3l-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL3L(page, 94);
    return captureLab(page, 'l3l-baseline');
  } },

  // ---------- 03-03 的步骤图（t2t-*，2026-12-03）：收子图、发布蓝图、从蓝图起一张新工作流 ----------
  // 起点是学习者照 01-02 存的 L1（t2t-stage.mjs 用 l2-stage 的 L1_LEARNER），各步的工作流状态由 t2tStage(step) / t2tWorkflow(step) 给。
  // 走真实路径的：侧栏「工作流」点 L1、右键「另存为」L1_subgraph、收起面板、「适应视图」、拖画布、Ctrl+A、按住 Shift 点标题栏、点「将选区转换为子图」、双击标题改名、
  // 点标题选子图 → 「编辑子图组件」→ 右面板点眼睛提升（滚轮滚面板）、「+」、Ctrl+S 输 T2T、搜索框加 Markdown Note / 蓝图副本 / 分辨率选择器 / 保存图像、双击便签正文粘全文、
  // 拖便签右下角、「发布子图」→「确认」、显示高级输入、三条线真拖（前两条拖到控件行上变成输入圆点）、前缀、拨开关。两张真出图走 Run 栏「运行」（t2tRunShot）。
  // 服务端：installT2T / removeT2T 管学习者的 L1.json、另存和 Ctrl+S 写出来的 L1_subgraph.json / T2T.json；发布那几张要把作者机器上已有的 subgraphs/Anima T2T.json
  //（review-library 那张 2026-11-28 留下的，sha256 68c229a0…）挪到 baseline/Anima-T2T-p22.json、拍完放回，不然「发布子图」会弹「覆盖现有子工作流？」；
  // 发布出来的那份存成 baseline/Anima-T2T-22.json，第 34 步起搜蓝图的几张把它装进节点库（before 装、after 卸）。
  // 整幅画布四张（t2t-canvas-converted / promoted / note / new）用 2100 宽的视口、scale 0.6（L1_subgraph 的三个节点跨 2834 图坐标宽，面板开着也放得下）。

  /** 第 1 步：点侧栏「工作流」，再点列表里的 L1（真实点击）：画布是 01-02 存下时的样子（19 个节点、46%），面板留着不收，右面板也开着（第 4 步要说 保存图像 在它后面） */
  't2t-open-l1': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    const r = await openL1PanelT2T(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 't2t-open-l1', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 2 步：在 L1 的标签页上点右键「另存为」、输 L1_subgraph 回车（真实的另存为，会写 workflows/L1_subgraph.json，after 钩子删）：多出叫 L1_subgraph 的标签页，L1 的还在；面板里两行都在 */
  't2t-tab-l1subgraph': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    await openL1PanelT2T(page);
    await saveAsTab(page, 'L1', 'L1_subgraph');
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), t1: P.tabRect('L1'), t1s: P.tabRect('L1_subgraph'), rowL1: P.workflowRow('L1'), rowL1s: P.workflowRow('L1_subgraph'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L1_subgraph\.json$/.test(r.active || '') || r.nodes !== 19 || !r.t1 || !r.t1s || !r.rowL1 || !r.rowL1s || !r.panel?.w || r.ov.length) throw new Error('另存为 L1_subgraph 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L1_subgraph.json') || !wf.includes('L1.json')) throw new Error('另存为后服务端 workflows/ 里没有 L1.json / L1_subgraph.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL1s.y + r.rowL1s.h + 40) }, 't2t-tab-l1subgraph', [
      { kind: 'box', x: r.t1s.x - 4, y: -1, w: r.t1s.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL1s.x + 2, y: r.rowL1s.y + 2, w: r.rowL1s.w - 4, h: r.rowL1s.h - 4, color: C.green },
    ]);
  } },

  /** 第 3 步：点「工作流」面板右上角的 ×（真实点击）：面板收起，画布从窗口左缘开始，被面板压着的那一列整个露出来 */
  't2t-sidebar-closed': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    const r = await l1SavedAndPanelClosed(page);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 't2t-sidebar-closed', [
      label(80, 880, '面板右上角的 ×：把「工作流」面板收起来', C.amber, '画布从窗口左缘开始，刚才被面板压着的 分辨率选择器、UNet加载器 那一列整个露出来'),
    ]);
  } },

  /** 第 4 步：点右下角「适应视图」（真实点击）：19 个节点缩到画布的上下范围里（42%），保存图像 还在右侧面板后面只露一半（框出） */
  't2t-fit-view': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    const r = await l1SavedAndPanelClosed(page);
    const fit = await rects(page, `({ b: P.center('button[aria-label^="适应视图"]'), zoom: P.textRect(/^\\d+%$/) })`);
    await page.click(fit.b.x, fit.b.y); await sleep(1000);
    const s = await rects(page, `({ save: ${N(33)}, panel: P.t2tPanelRect(), zoom: P.textRect(/^\\d+%$/), scale: app.canvas.ds.scale })`);
    console.log(`\n  适应视图之后：${s.zoom?.text}，保存图像 ${JSON.stringify(s.save)}，面板左缘 ${s.panel?.x}`);
    if (!(s.scale > 0.38 && s.scale < 0.46) || s.save.x + s.save.w <= s.panel.x) throw new Error('适应视图之后的样子不对（保存图像 该被右侧面板盖住一半）：' + JSON.stringify(s));
    await page.parkMouse(1500, 950);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 't2t-fit-view', [
      pin(fit.b.x + 22, fit.b.y - 22, '①', C.amber),
      { kind: 'box', x: s.save.x - 2, y: s.save.y - 2, w: (s.panel.x - s.save.x) + 2, h: s.save.h + 4, color: C.green },
    ]);
  } },

  /** 第 5 步：在空白处按住左键往左拖（真实拖动）：19 个节点整体往左挪，保存图像 从右侧面板后面出来（框出） */
  't2t-canvas-shifted': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    const r = await l1SavedAndPanelClosed(page);
    const fit = await rects(page, `P.center('button[aria-label^="适应视图"]')`);
    await page.click(fit.x, fit.y); await sleep(900);
    const from = { x: 1000, y: 860 };
    if (await page.evaluate(`!!document.elementFromPoint(${from.x}, ${from.y})?.closest('[data-node-id], button, [role=dialog]')`)) throw new Error(`(${from.x}, ${from.y}) 不是空白画布`);
    const before = await page.evaluate(`JSON.stringify([...app.canvas.ds.offset])`);
    await page.drag(from, { x: from.x - 150, y: from.y }, { steps: 10 }); await sleep(600);
    const s = await rects(page, `({ save: ${N(33)}, panel: P.t2tPanelRect(), offset: app.canvas.ds.offset, sel: P.selectedIds().length, ds: app.canvas.ds.scale })`);
    console.log(`\n  拖画布：offset ${before} → ${JSON.stringify(s.offset)}；保存图像 右缘 ${Math.round(s.save.x + s.save.w)}，面板左缘 ${Math.round(s.panel.x)}；选中 ${s.sel}`);
    if (s.sel !== 0 || s.save.x + s.save.w > s.panel.x) throw new Error('拖画布之后 保存图像 没露出来（或者拖成了框选）：' + JSON.stringify(s));
    await page.parkMouse(1500, 950);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 't2t-canvas-shifted', [
      { kind: 'box', x: s.save.x - 3, y: s.save.y - 3, w: s.save.w + 6, h: s.save.h + 6, color: C.green },
    ]);
  } },

  /** 第 6 步：空白处点一下、Ctrl+A（真按键）：19 个白边、外面虚线框、右侧面板「选中了 19 个节点」、选区工具栏八个按钮 */
  't2t-select-all': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    return selectionShot(page, 't2t-select-all', { want: 19, pins: null });
  } },
  /** 第 7 步：按住 Shift 点 分辨率选择器 的标题栏（modifiers 8）：它的白边没了，右侧面板「选中了 18 个节点」 */
  't2t-shift-resolution': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    return selectionShot(page, 't2t-shift-resolution', { want: 18, shift: 34, pins: (r) => [pin(r.target.x + r.target.w / 2 + 20, r.target.y - 22, '①', C.amber)] });
  } },
  /** 第 8 步：再按住 Shift 点 保存图像 的标题栏：「选中了 17 个节点」，虚线框里是要收进去的 17 个 */
  't2t-shift-save': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    return selectionShot(page, 't2t-shift-save', { want: 17, shift: 34, then: 33, pins: (r) => [pin(r.target.x + r.target.w / 2 + 20, r.target.y - 22, '①', C.amber)] });
  } },

  /** 第 9 步：点选区工具栏的「将选区转换为子图」（真实点击）：17 个节点收成标题 New Subgraph 的方块，width / height 接着 分辨率选择器 的两条线，图像 接着 保存图像 */
  't2t-converted': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    const s = await selectionShot(page, null, { want: 17, shift: 34, then: 33 });
    const cb = await rects(page, `(() => { const b = document.querySelector('[data-testid=selection-toolbox] [data-testid=convert-to-subgraph-button]'); if (!b) return null; const c = P.center(b); const el = document.elementFromPoint(c.x, c.y); return { ...c, covered: el !== b && !b.contains(el) }; })()`);
    if (!cb) throw new Error('选区工具栏上没有「将选区转换为子图」按钮');
    if (cb.covered) throw new Error('「将选区转换为子图」被右侧面板盖住了（课文第 9 步的「不对的话」）：' + JSON.stringify(cb));
    await page.click(cb.x, cb.y); await sleep(1500);
    const st = await page.evaluate(`JSON.stringify((() => { const g = app.graph; const sg = g._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode()); return { nodes: g._nodes.map((n) => String(n.id) + ':' + (n === sg ? 'SUBGRAPH' : n.type)), links: g.links.size, name: sg?.subgraph?.name, title: sg?.title, inputs: sg?.inputs.map((i) => i.name), inner: sg?.subgraph?._nodes?.length, innerLinks: sg?.subgraph?.links?.size, inLinks: sg?.inputs.map((i) => i.link == null ? null : String(g.links.get(i.link)?.origin_id)), outLinks: (sg?.outputs[0].links || []).map((id) => String(g.links.get(id)?.target_id)), sel: window.__shot.selectedIds() }; })())`);
    const j = JSON.parse(st);
    console.log(`\n  收成子图：${st}`);
    if (j.nodes.length !== 3 || !/SUBGRAPH$/.test(j.nodes[2]) || j.links !== 3 || j.name !== 'New Subgraph' || j.inner !== 17 || j.innerLinks !== 26 || j.inLinks.slice(0, 2).join() !== '34,34' || j.outLinks.join() !== '33') throw new Error('收成子图之后不对：' + st);
    // 放大到能看清方块上的字：三个节点跨 2834 图坐标，面板开着放不下整幅，取 分辨率选择器 到方块右边（保存图像 那条线出画）
    await page.call('place', 0.7, [-324, 500], [140, 420]); await page.call('nextFrame');
    await page.parkMouse(1500, 950); await sleep(300);
    const r = await rects(page, `({ rs: ${N(34)}, sg: ${N(44)}, save: ${N(33)}, title: P.titleRect(44), w: ${S('44-in-0')}, h: ${S('44-in-1')}, wOut: ${S('34-out-0')}, hOut: ${S('34-out-1')}, out: ${S('44-out-0')}, panel: P.t2tPanelRect() })`);
    const color = await page.call('slotColor', '34-out-0') || C.blue;
    return shot(page, cropAround(union(r.rs, r.sg), { pad: 60, minW: 900, minH: 600 }, VP), 't2t-converted', [
      { kind: 'box', x: r.title.x - 8, y: r.title.y - 6, w: r.title.w + 16, h: r.title.h + 12, color: C.amber },
      pinNear(r.wOut, -16, '①', color), pinNear(r.hOut, 16, '②', color), dotPin(r.out, '③', await page.call('slotColor', '44-out-0') || C.blue),
    ]);
  } },

  /** 第 10 步：在方块上滚轮向上滚放大（真实的滚轮）：画布上只剩 分辨率选择器、New Subgraph 方块 和 保存图像 三个节点 */
  't2t-canvas-converted': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, t2tStage(10), 'L1_subgraph');
    await page.call('place', 0.42, [0, 0], [190, 300]); await page.call('nextFrame');
    const n = await rects(page, N(44));
    await page.mouse('mouseMoved', n.x + n.w / 2, n.y + n.h / 2);
    for (let i = 0; i < 3; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(n.x + n.w / 2), y: Math.round(n.y + n.h / 2), deltaX: 0, deltaY: -120 }); await sleep(150); }
    await sleep(600);
    let s = await t2tCanvasRects(page);
    console.log(`\n  滚轮之后缩放 ${s.scale.toFixed(3)}；三个节点 ${JSON.stringify([s.rs, s.sg, s.save].map((q) => [Math.round(q.x), Math.round(q.right)]))}，画布到 ${Math.round(s.panel.x)}`);
    if (!(s.scale > 0.45)) throw new Error('滚轮之后没放大：' + s.scale);
    if (s.rs.x < 56 || s.save.x + s.save.w > s.panel.x) { console.log(`\n  （滚轮之后 分辨率选择器 / 保存图像 出了可见区，摆到放得下的视图：scale ${T2T_WHOLE_SCALE}）`); await page.call('place', T2T_WHOLE_SCALE, ...T2T_WHOLE_ANCHOR); await page.call('nextFrame'); s = await t2tCanvasRects(page); }
    await page.parkMouse(1900, 950);
    return shot(page, t2tWholeClip(s, VP_WIDE), 't2t-canvas-converted');
  } },

  /** 第 11 步：双击标题 New Subgraph（真实双击）：标题变成行内输入框，里面的字已全选 */
  't2t-rename-input': { fresh: true, viewport: VP, async run(page) {
    const { r } = await focusT2T(page, t2tStage(10), [44], `({ sg: ${N(44)}, title: P.titleRect(44) })`, { scale: 1.2 });
    await page.doubleClick(r.title.x + r.title.w / 2, r.title.y + r.title.h / 2); await sleep(600);
    const s = await rects(page, `({ input: P.domRect('input[data-testid=node-title-input]'), sg: ${N(44)}, value: document.querySelector('input[data-testid=node-title-input]')?.value, selected: (() => { const i = document.querySelector('input[data-testid=node-title-input]'); return !!i && i.selectionStart === 0 && i.selectionEnd === i.value.length; })() })`);
    if (!s.input || s.value !== 'New Subgraph' || !s.selected) throw new Error('双击标题之后没有出现全选着 New Subgraph 的输入框：' + JSON.stringify(s));
    await page.parkMouse(1500, 950);
    return shot(page, cropAround(s.sg, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-rename-input', [{ kind: 'box', x: s.input.x - 3, y: s.input.y - 3, w: s.input.w + 6, h: s.input.h + 6, color: C.amber }]);
  } },

  /** 第 12 步：输入 Anima T2T 回车（真实输入）：标题变成 Anima T2T */
  't2t-renamed': { fresh: true, viewport: VP, async run(page) {
    const { r } = await focusT2T(page, t2tStage(10), [44], `({ sg: ${N(44)}, title: P.titleRect(44) })`, { scale: 1.2 });
    await page.doubleClick(r.title.x + r.title.w / 2, r.title.y + r.title.h / 2); await sleep(500);
    await page.insertText('Anima T2T'); await sleep(200); await page.key('Enter'); await sleep(700);
    const s = await rects(page, `({ sg: ${N(44)}, title: P.titleRect(44), value: document.querySelector('input[data-testid=node-title-input]')?.value ?? null, model: app.graph._nodes.find((n) => String(n.id) === '44')?.title, name: app.graph._nodes.find((n) => String(n.id) === '44')?.subgraph?.name, overlays: P.overlays().length })`);
    if (s.value !== null || s.model !== 'Anima T2T' || s.name !== 'Anima T2T' || s.overlays) throw new Error('改名之后不对：' + JSON.stringify(s));
    await page.parkMouse(1500, 950);
    console.log(`\n  标题 ${s.model}，子图名 ${s.name}`);
    return shot(page, cropAround(s.sg, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-renamed', [{ kind: 'box', x: s.title.x - 6, y: s.title.y - 5, w: s.title.w + 12, h: s.title.h + 10, color: C.green }]);
  } },

  /** 第 13 步：点一下 Anima T2T 的标题栏（真实点击）：白边 + 工具栏，多了「编辑子图组件」「发布子图」 */
  't2t-subgraph-toolbox': { fresh: true, viewport: VP, async run(page) {
    const { r } = await focusT2T(page, t2tStage(12), [44], `({ sg: ${N(44)}, title: P.titleRect(44) })`, { scale: 1.2 });
    const s = await selectSubgraph(page, r.title);
    const btns = s.tb.buttons;
    const edit = btns.find((b) => b.aria === '编辑子图组件'), pub = btns.find((b) => b.aria === '发布子图');
    if (!edit || !pub || btns.length !== 8) throw new Error('只选中子图时的工具栏不对：' + JSON.stringify(btns.map((b) => b.aria)));
    await page.parkMouse(1500, 950);
    return shot(page, cropAround(union(r.sg, s.tb.rect), { pad: 60, minW: 900, minH: 600 }, VP), 't2t-subgraph-toolbox', [
      { kind: 'box', x: s.tb.rect.x - 4, y: s.tb.rect.y - 4, w: s.tb.rect.w + 8, h: s.tb.rect.h + 8, color: C.amber },
      pin(edit.r.x + edit.r.w / 2, edit.r.y - 16, '①', C.amber), pin(pub.r.x + pub.r.w / 2, pub.r.y - 16, '②', C.amber),
    ]);
  } },

  /** 第 14 步：点「编辑子图组件」（真实点击）：右侧面板两栏「节点上显示」6 行 /「隐藏/嵌套参数」17 行，每行右边一个闭着的眼睛 */
  't2t-promote-panel': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditor(page, t2tStage(12));
    const rows = s.hidden.filter((q) => q.r.y + q.r.h <= 1000);
    console.log(`\n  面板：显示栏 ${s.shown.length} 行，隐藏栏 ${s.hidden.length} 行（窗口里看得到 ${rows.length} 行，到「${rows.at(-1)?.text}」）`);
    if (s.shown.length !== 6 || s.hidden.length !== 17 || !s.hidden[0].text.startsWith('UNet加载器 unet_name')) throw new Error('「编辑子图组件」面板的行不对：' + JSON.stringify({ shown: s.shown.map((q) => q.text), hidden: s.hidden.map((q) => q.text) }));
    await page.parkMouse(1500, 950);
    return shot(page, panelClip(s.panel), 't2t-promote-panel', [{ kind: 'box', x: s.hidden[0].btn.r.x - 3, y: s.hidden[0].btn.r.y - 3, w: s.hidden[0].btn.r.w + 6, h: s.hidden[0].btn.r.h + 6, color: C.amber }]);
  } },

  /** 第 15 步：点「UNet加载器 unet_name」右边的眼睛：这一行跳到上面那栏，子图节点 seed 下面多出一栏 unet_name */
  't2t-promote-unet': { fresh: true, viewport: VP, async run(page) {
    return promoteShot(page, 't2t-promote-unet', 14, 'UNet加载器 unet_name', 6, 'unet_name', ['anima-base-v1.0.safetensors']);
  } },
  /** 第 16 步：点「加载CLIP clip_name」右边的眼睛 */
  't2t-promote-clip': { fresh: true, viewport: VP, async run(page) {
    return promoteShot(page, 't2t-promote-clip', 15, '加载CLIP clip_name', 7, 'clip_name', ['qwen_3_06b_base.safetensors']);
  } },
  /** 第 17 步：点「加载VAE vae_name」右边的眼睛：seed 下面三栏下拉 */
  't2t-promote-vae': { fresh: true, viewport: VP, async run(page) {
    return promoteShot(page, 't2t-promote-vae', 16, '加载VAE vae_name', 8, 'vae_name', ['qwen_image_vae.safetensors']);
  } },
  /** 第 18 步：在右侧面板上滚轮向下滚（真实的滚轮）：列表往上走，露出下面的行，一直到最后」 */
  't2t-panel-scrolled': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditor(page, t2tStage(17));
    const sc = await scrollPanel(page, 99999);
    const after = await editorRows(page);
    const visible = after.hidden.filter((q) => q.r.y >= 100 && q.r.y + q.r.h <= 1000);
    const last = after.hidden.at(-1);
    console.log(`\n  面板滚到 ${sc.scrollTop}（最大 ${sc.max}）；隐藏栏可见 ${visible.length} 行，最后一行「${last.text}」在 y ${Math.round(last.r.y)}–${Math.round(last.r.y + last.r.h)}`);
    if (sc.scrollTop < sc.max - 2 || last.r.y + last.r.h > 1000) throw new Error('滚到底之后最后一行「布尔值 value」没整个露出来：' + JSON.stringify({ sc, last }));
    const lora = after.hidden.find((q) => /LoRA加载器（仅模型） lora_name/.test(q.text));
    await page.parkMouse(1500, 950);
    return shot(page, panelClip(s.panel), 't2t-panel-scrolled', [
      { kind: 'box', x: lora.r.x - 2, y: lora.r.y - 2, w: lora.r.w + 4, h: lora.r.h + 4, color: C.amber },
      { kind: 'box', x: last.r.x - 2, y: last.r.y - 2, w: last.r.w + 4, h: last.r.h + 4, color: C.amber },
    ]);
  } },
  /** 第 19 步：点「LoRA加载器（仅模型） lora_name」右边的眼睛（滚过之后才看得到） */
  't2t-promote-lora': { fresh: true, viewport: VP, async run(page) {
    return promoteShot(page, 't2t-promote-lora', 18, 'LoRA加载器（仅模型） lora_name', 9, 'lora_name', ['anima-turbo-lora-v0.2.safetensors'], { scroll: 600 });
  } },
  /** 第 20 步：再滚一下，点「布尔值 value」右边的眼睛：子图节点上多出一个开关，10 样都在了 */
  't2t-promote-value': { fresh: true, viewport: VP, async run(page) {
    return promoteShot(page, 't2t-promote-value', 19, '布尔值 value', 10, 'value', [false], { scroll: 600, scroll2: 99999 });
  } },

  /** 第 21 步：在空白处点一下（真实点击）：右侧面板的子图编辑器和工具栏都没了、白边没了；Anima T2T 方块上 10 样控件 */
  't2t-canvas-promoted': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, t2tStage(20), 'L1_subgraph');
    await selectSubgraph(page, await rects(page, 'P.titleRect(44)'));
    await clickBlank(page, ...T2T_BLANK);
    const s = await t2tCanvasRects(page);
    const still = await page.evaluate(`({ toolbox: !!document.querySelector('[data-testid=selection-toolbox]'), editor: !!document.querySelector('[data-testid=subgraph-editor-shown-section]'), sel: window.__shot.selectedIds().length, panelText: (() => { const t = window.__shot.textRect(/工作流总览|选中了 \\d+ 个节点/); return t?.text ?? null; })() })`);
    console.log(`\n  点空白之后：${JSON.stringify(still)}`);
    if (still.toolbox || still.editor || still.sel !== 0) throw new Error('点空白之后工具栏 / 编辑器没收：' + JSON.stringify(still));
    await page.call('place', T2T_WHOLE_SCALE, ...T2T_WHOLE_ANCHOR); await page.call('nextFrame');
    await page.parkMouse(1900, 1000);
    const r = await t2tCanvasRects(page);
    return shot(page, t2tWholeClip(r, VP_WIDE), 't2t-canvas-promoted');
  } },

  /** 第 22 步：在 Anima T2T 右边的空白处双击、输 MarkdownNote（真实输入）：第一条叫 Markdown Note */
  't2t-search-note': { fresh: true, viewport: VP, async run(page) {
    return searchShot(page, 't2t-search-note', t2tStage(21), 'MarkdownNote', /Markdown Note/, { desc: 'Node that add notes to your project' });
  } },
  /** 第 23 步：回车，便签跟着鼠标，挪到 Anima T2T 和 保存图像 之间点一下放下（真实放下）：棕色的小方块，标题 Markdown Note，里面空着 */
  't2t-note-added': { fresh: true, viewport: VP, async run(page) {
    const at = await noteView(page, t2tStage(22));
    const id = await addViaSearch(page, at, 'MarkdownNote', NOTE_POS);
    if (id !== '45') throw new Error(`便签的 id 是 ${id}，不是 45`);
    const left = await settle(page, at.x - 200, at.y + 260);
    if (left.length) throw new Error('放下便签后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ note: ${N(45)}, sg: ${N(44)}, text: document.querySelector('[data-node-id="45"]')?.innerText.replace(/\\s+/g, ' '), value: String(P.widget(45, 'text') ?? ''), size: app.graph._nodes.find((n) => String(n.id) === '45').size, pos: Array.from(app.graph._nodes.find((n) => String(n.id) === '45').pos).map((v) => +v.toFixed(1)) })`);
    console.log(`\n  便签：${r.text}，值 ${JSON.stringify(r.value)}，size ${JSON.stringify(r.size)}，pos ${JSON.stringify(r.pos)}`);
    if (r.text.trim() !== 'Markdown Note' || r.value !== '') throw new Error('刚放下的便签不该有内容：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.note, r.sg), { pad: 70, minW: 900, minH: 600 }, VP), 't2t-note-added', [{ kind: 'box', x: r.note.x - 3, y: r.note.y - 3, w: r.note.w + 6, h: r.note.h + 6, color: C.green }]);
  } },
  /** 第 24 步：双击便签的正文（真实双击）：变成一个空白的编辑框，光标在里面 */
  't2t-note-editing': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(23));
    const s = await noteEditing(page);
    await page.parkMouse(1500, 980);
    return shot(page, cropAround(s.node, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-note-editing', [{ kind: 'box', x: s.rect.x - 3, y: s.rect.y - 3, w: s.rect.w + 6, h: s.rect.h + 6, color: C.amber }]);
  } },
  /** 第 25 步：在编辑框里 Ctrl+V 粘全文（Input.insertText）：编辑框里排满原文，便签自己长高了；右侧面板 text 一栏里已经排好了标题和表格（实时预览） */
  't2t-note-pasted': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(23), { panel: true });
    const s = await noteEditing(page);
    await page.insertText(NOTE_TEXT); await sleep(1200);
    const r = await rects(page, `({ note: ${N(45)}, value: String(P.widget(45, 'text') ?? ''), panel: P.t2tPanelRect(), md: P.domRect('[data-node-id="45"] textarea'), preview: (() => { const el = [...document.querySelectorAll('.widget-markdown, [class*=markdown]')].find((e) => { const b = e.getBoundingClientRect(); return b.left > 1200 && b.width > 100 && e.querySelector('table'); }); return el ? P.rect(el) : null; })(), table: !!document.querySelector('[data-node-id="45"] textarea')?.value.includes('| steps |') })`);
    console.log(`\n  粘完：${r.value.length} 字（课文 ${NOTE_TEXT.length}），便签 ${Math.round(r.note.w)}×${Math.round(r.note.h)}，右面板预览 ${JSON.stringify(r.preview)}`);
    if (r.value !== NOTE_TEXT || !r.preview) throw new Error(`粘完之后便签的值和课文不一样（${r.value.length} / ${NOTE_TEXT.length}），或者右面板没有预览：` + JSON.stringify({ preview: r.preview }));
    await page.parkMouse(1500, 990);
    // 便签在画布左边、预览在右面板：裁剪从便签左边到面板右缘，高度到预览里的表格底下
    const clip = { x: Math.max(0, Math.round(r.note.x - 60)), y: Math.round(Math.min(r.note.y, r.preview.y) - 50), width: VP[0] - Math.max(0, Math.round(r.note.x - 60)), height: Math.round(Math.min(VP[1], r.preview.y + 420) - (Math.min(r.note.y, r.preview.y) - 50)) };
    return shot(page, clip, 't2t-note-pasted', [
      { kind: 'box', x: r.md.x - 3, y: r.md.y - 3, w: r.md.w + 6, h: r.md.h + 6, color: C.amber },
      { kind: 'box', x: r.preview.x - 4, y: r.preview.y - 4, w: r.preview.w + 8, h: 360, color: C.green },
    ]);
  } },
  /** 第 26 步：在空白处点一下（真实点击）：便签里排好了标题、表、几节；还很窄，表格的字折着 */
  't2t-note-rendered': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(25));
    await clickBlank(page, 1200, 900);
    const r = await rects(page, `({ note: ${N(45)}, md: (() => { const el = document.querySelector('[data-node-id="45"] [class*=markdown]'); return el ? { r: P.rect(el), table: !!el.querySelector('table'), h1: el.querySelectorAll('h1,h2').length, text: el.innerText.replace(/\\s+/g, ' ').slice(0, 60) } : null; })(), editing: (() => { const t = document.querySelector('[data-node-id="45"] textarea'); return !!t && t.getBoundingClientRect().width > 0; })(), sel: P.selectedIds().length })`);
    console.log(`\n  点空白之后：${JSON.stringify(r.md)}；还在编辑 ${r.editing}；选中 ${r.sel}`);
    if (!r.md?.table || !r.md.h1 || r.editing) throw new Error('点空白之后便签没渲染成 Markdown：' + JSON.stringify(r));
    await page.parkMouse(1500, 990);
    return shot(page, cropAround(r.note, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-note-rendered');
  } },
  /** 第 27 步：按住便签右下角往右拖（真实拖动）：便签变宽，表格三列不再折行；右下角的斜向箭头框出 */
  't2t-note-widened': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(26));
    const before = await rects(page, `({ note: ${N(45)}, size: app.graph._nodes.find((n) => String(n.id) === '45').size, scale: app.canvas.ds.scale })`);
    const from = { x: before.note.x + before.note.w - 6, y: before.note.y + before.note.h - 6 };
    await page.drag(from, { x: from.x + Math.round((NOTE_W_WIDE - before.size[0]) * before.scale), y: from.y }, { steps: 16, hold: 500 });
    await sleep(600);
    const r = await rects(page, `({ note: ${N(45)}, size: app.graph._nodes.find((n) => String(n.id) === '45').size, pos: Array.from(app.graph._nodes.find((n) => String(n.id) === '45').pos), md: (() => { const el = document.querySelector('[data-node-id="45"] [class*=markdown]'); return el ? { r: P.rect(el), rows: el.querySelectorAll('table tr').length, cellTops: [...el.querySelectorAll('table tr:nth-child(3) td, table tr:nth-child(3) th')].map((c) => Math.round(c.getBoundingClientRect().top)) } : null; })() })`);
    console.log(`\n  拖角：size ${JSON.stringify(before.size)} → ${JSON.stringify(r.size)}，pos ${JSON.stringify(r.pos.map((v) => +v.toFixed(1)))}；表第三行三格的 top ${JSON.stringify(r.md?.cellTops)}`);
    if (!(r.size[0] >= NOTE_W_WIDE - 40 && r.size[0] <= NOTE_W_WIDE + 80)) throw new Error('拖角之后宽度不对：' + JSON.stringify({ before: before.size, after: r.size }));
    if (Math.abs(r.note.y - before.note.y) > 3 || Math.abs(r.note.x - before.note.x) > 3) throw new Error('拖角把便签整体挪了位：' + JSON.stringify({ before: before.note, after: r.note }));
    // 鼠标放回角上，隐形把手（cursor se-resize）显出来再截
    await page.mouse('mouseMoved', r.note.x + r.note.w - 7, r.note.y + r.note.h - 7); await sleep(500);
    const handle = await rects(page, `(() => { const P = window.__shot; const el = document.querySelector('[data-node-id="45"]'); const hs = [...el.querySelectorAll('*')].filter((e) => /se-resize/.test(getComputedStyle(e).cursor)); return hs.map((e) => ({ ...P.rect(e), op: getComputedStyle(e).opacity, tag: e.tagName })).sort((a, b) => a.w - b.w)[0] || null; })()`);
    await page.call('nextFrame');
    return shot(page, cropAround(r.note, { pad: 80, minW: 1000, minH: 600 }, VP), 't2t-note-widened', handle ? [{ kind: 'box', x: handle.x - 6, y: handle.y - 6, w: handle.w + 12, h: handle.h + 12, color: C.amber }] : []);
  } },
  /** 第 27 步末的整幅画布：便签在 Anima T2T 右边，分辨率选择器、Anima T2T、便签、保存图像 都在（L1_subgraph 存下时的样子） */
  't2t-canvas-note': { fresh: true, viewport: VP_WIDE, async run(page) {
    await stage(page, t2tStage(27), 'L1_subgraph');
    await page.call('place', T2T_WHOLE_SCALE, ...T2T_WHOLE_ANCHOR); await page.call('nextFrame');
    await blurWidget(page); await page.parkMouse(1900, 1050);
    const s = await t2tCanvasRects(page);
    if (s.save.x + s.save.w > s.panel.x || s.note.x + s.note.w > s.save.x) throw new Error('整幅画布放不下或者便签压着 保存图像：' + JSON.stringify(s));
    return shot(page, t2tWholeClip(s, VP_WIDE), 't2t-canvas-note');
  } },
  /** 第 28 步：对着实验记录本改「我现在的默认组合」那一行之后：那一行已是实验记录本最后一行今日基线的值（框出）。
   *  那组值（03-02 第 94 步）和便签的起点值是同一组，所以机器上文字不变；学习者自己定的值不同才看得出变化 */
  't2t-note-baseline': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(28));
    const r = await rects(page, `({ note: ${N(45)}, line: P.textRect(/aesthetic-v1\\.1 \\+ greg 0\\.8 \\+ maya 1\\.0/), value: String(P.widget(45, 'text') ?? '') })`);
    if (!r.line || !r.value.includes(NOTE_BASELINE_LINE)) throw new Error('便签里找不到「我现在的默认组合」那一行：' + JSON.stringify(r));
    await page.parkMouse(1500, 990);
    return shot(page, cropAround(r.note, { pad: 60, minW: 1000, minH: 600 }, VP), 't2t-note-baseline', [{ kind: 'box', x: r.line.x - 6, y: r.line.y - 4, w: r.line.w + 12, h: r.line.h + 8, color: C.green }]);
  } },

  /** 第 29 步：点一下 Anima T2T 的标题栏：白边 + 带「发布子图」的工具栏 */
  't2t-subgraph-selected': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(28));
    const s = await selectSubgraph(page, await rects(page, 'P.titleRect(44)'));
    const pub = s.tb.buttons.find((b) => b.aria === '发布子图');
    if (!pub || pub.covered) throw new Error('工具栏上没有可点的「发布子图」：' + JSON.stringify(s.tb.buttons.map((b) => b.aria)));
    await page.parkMouse(1500, 980);
    return shot(page, cropAround(union(s.node, s.tb.rect, await rects(page, N(45))), { pad: 50, minW: 1000, minH: 600 }, VP), 't2t-subgraph-selected', [
      { kind: 'box', x: s.tb.rect.x - 4, y: s.tb.rect.y - 4, w: s.tb.rect.w + 8, h: s.tb.rect.h + 8, color: C.amber },
      pin(pub.r.x + pub.r.w / 2, pub.r.y - 16, '①', C.amber),
    ]);
  } },
  /** 第 30 步：点工具栏的「发布子图」（真实点击）：对话框「保存子工作流到节点库」，「子图名称」预填着 Anima T2T */
  't2t-publish-dialog': { fresh: true, viewport: VP, async run(page) {
    await noteView(page, t2tStage(28));
    const s = await selectSubgraph(page, await rects(page, 'P.titleRect(44)'));
    const d = await clickPublish(page, s.tb);
    await page.parkMouse(300, 940);
    return shot(page, cropAround(d.rect, { pad: 140, minW: 900, minH: 600 }, VP), 't2t-publish-dialog', [
      { kind: 'box', x: d.input.x - 3, y: d.input.y - 3, w: d.input.w + 6, h: d.input.h + 6, color: C.amber },
      pinBeside(d.ok, '①', C.blue, 'right'),
    ]);
  } },
  /** 第 31 步：点「确认」（真实点击；作者机器上已有的 Anima T2T.json 先挪开、拍完放回）：对话框关掉，右上角绿色对勾的提示「已保存到节点库」；
   *  发布出来的蓝图存成 baseline/Anima-T2T-22.json（第 34 步起搜蓝图的几张用） */
  't2t-publish-toast': { fresh: true, viewport: VP, before: () => installT2T({ moveAuthor: true }), after: removeT2T, async run(page) {
    await noteView(page, t2tStage(28));
    const s = await selectSubgraph(page, await rects(page, 'P.titleRect(44)'));
    const d = await clickPublish(page, s.tb);
    await page.click(d.ok.x + d.ok.w / 2, d.ok.y + d.ok.h / 2); await sleep(1100);
    const r = await rects(page, `({ toast: (() => { const P = window.__shot; const t = [...document.querySelectorAll('.z-toast, [class*=toast]')].filter((e) => /已保存到节点库/.test(e.innerText || '') && e.getBoundingClientRect().width > 0).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return t ? { r: P.rect(t), text: t.innerText.replace(/\\s+/g, ' ') } : null; })(), dialogs: [...document.querySelectorAll('[role=dialog]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.replace(/\\s+/g, ' ').slice(0, 60)), run: P.domRect('button[data-testid=queue-button]') })`);
    console.log(`\n  toast：${JSON.stringify(r.toast)}；对话框 ${JSON.stringify(r.dialogs)}`);
    if (!r.toast || !/已保存到节点库/.test(r.toast.text) || r.dialogs.length) throw new Error('点「确认」之后没有「已保存到节点库」的提示，或者对话框没关：' + JSON.stringify(r));
    await page.parkMouse(1500, 990);
    const png = await shot(page, { x: 300, y: 44, width: VP[0] - 300, height: 260 }, 't2t-publish-toast', [
      { kind: 'box', x: r.toast.r.x - 3, y: r.toast.r.y - 3, w: r.toast.r.w + 6, h: r.toast.r.h + 6, color: C.green },
    ]);
    // 发布出来的蓝图：核结构、存副本
    await sleep(500);
    if (!existsSync(T2T_BP_SERVER)) throw new Error('点「确认」之后服务端 subgraphs/Anima T2T.json 没有出现');
    const bp = JSON.parse(readFileSync(T2T_BP_SERVER, 'utf8'));
    const def = bp.definitions?.subgraphs?.[0];
    if (bp.nodes?.length !== 1 || def?.name !== SUBGRAPH_NAME || def.inputs?.length !== 10 || def.nodes?.length !== 17 || bp.nodes[0].widgets_values?.length !== 10) throw new Error('发布出来的蓝图结构不对：' + JSON.stringify({ nodes: bp.nodes?.length, name: def?.name, inputs: def?.inputs?.length, inner: def?.nodes?.length, wv: bp.nodes?.[0]?.widgets_values?.length }));
    copyFileSync(T2T_BP_SERVER, T2T_BP_OURS);
    console.log(`\n  蓝图已存 ${T2T_BP_OURS.replace(ROOT + '/', '')}（${statSync(T2T_BP_SERVER).size} 字节，1 个节点、10 个输入、17 个内层节点）`);
    return png;
  } },

  /** 第 32 步：点顶栏的「+」（真实点击）：多出一张空白的标签页（学习者已有 L1、L1_subgraph 两张和一张空白的 Unsaved Workflow，新的是 Unsaved Workflow (2)），画布是空的 */
  't2t-new-tab': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    // 学习者点「+」之前顶栏的样子：L1、L1_subgraph（第 1–2 步真实打开 / 另存的）和页面自带的一张空白 Unsaved Workflow
    await learnerTabs(page);
    const before = await page.call('tabs');
    const plus = await clickPlusT2T(page);
    const after = await page.call('tabs');
    const nodes = await page.evaluate(`app.graph._nodes.length`);
    console.log(`\n  标签页：${JSON.stringify(before)} → ${JSON.stringify(after)}；当前画布 ${nodes} 个节点`);
    if (after.length !== before.length + 1 || nodes !== 0) throw new Error(`点「+」之后标签页没多一张或者画布不空：${JSON.stringify({ before, after, nodes })}`);
    const freshTab = after.find((t) => !before.includes(t));
    if (!/^Unsaved Workflow( \(\d+\))?$/.test(freshTab)) throw new Error(`新标签页叫「${freshTab}」，不是 Unsaved Workflow 开头`);
    console.log(`\n  新标签页叫「${freshTab}」（caption 写的是 Unsaved Workflow (2)，不一样就改 caption）`);
    return shot(page, TABC, 't2t-new-tab', [
      pin(plus.x + plus.w / 2, plus.y + plus.h / 2, '①', C.blue),
      label(plus.x - 140, 58, '点这里：新建一张空白工作流', C.blue, `多出来的标签页叫 ${freshTab}，画布是空的`),
    ]);
  } },
  /** 第 33 步：按 Ctrl+S、输 T2T、回车（真实保存，写 workflows/T2T.json，after 钩子删）：标签页的名字变成 T2T */
  't2t-tab-t2t': { fresh: true, viewport: VP, before: installT2T, after: removeT2T, async run(page) {
    await learnerTabs(page);
    await clickPlusT2T(page);
    await page.key('s', { ctrl: true }); await sleep(900);
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('Ctrl+S 后没有保存对话框：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(800, 940);
    const pre = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    await page.insertText('T2T'); await sleep(300);
    const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    if (value !== 'T2T') throw new Error(`输入框里是「${value}」，不是 T2T`);
    await page.key('Enter'); await sleep(1500);
    const r = await rects(page, `{ t2t: P.tabRect('T2T'), active: app.extensionManager.workflow.activeWorkflow?.path, title: document.title }`);
    const wf = await listWorkflows();
    console.log(`\n  对话框预填「${pre}」→ T2T；标签页 ${JSON.stringify(await page.call('tabs'))}；active ${r.active}；title ${r.title}；workflows/ ${wf.join(', ')}`);
    if (!/T2T\.json$/.test(r.active || '') || !r.t2t || !wf.includes('T2T.json')) throw new Error('Ctrl+S 存成 T2T 之后不对：' + JSON.stringify({ r, wf }));
    await page.parkMouse(800, 700);
    return shot(page, TABC, 't2t-tab-t2t', [{ kind: 'box', x: r.t2t.x - 4, y: -1, w: r.t2t.w + 8, h: 40, color: C.green }]);
  } },
  /** 第 34 步：在画布中间双击、输 Anima T2T（真实输入；节点库里装着我们发布的蓝图）：只有一条，带 Blueprint 角标，悬停出预览（列 10 个输入） */
  't2t-search-blueprint': { fresh: true, viewport: VP, before: () => installT2T({ blueprint: true }), after: removeT2T, async run(page) {
    await t2tBlankView(page);
    const at = { x: 200, y: 560 };
    const sb = await openSearch(page, at);
    await page.insertText('Anima T2T'); await sleep(1000);
    const r = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0); return { d: P.rect(d), rows: rows.map((e) => ({ t: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e), badge: !!e.querySelector('[class*=badge], [data-testid*=badge]') || /Blueprint/.test(e.innerText) })) }; })()`);
    console.log(`\n  搜「Anima T2T」：${r.rows.length} 条 → ${r.rows.map((q) => q.t).join(' | ')}`);
    if (r.rows.length !== 1 || !/Anima T2T Blueprint Subgraph Blueprints \/ User User generated subgraph blueprint/.test(r.rows[0].t)) throw new Error('搜 Anima T2T 的结果不对：' + JSON.stringify(r.rows.map((q) => q.t)));
    // 悬停：右边的预览卡列着 10 个输入
    await page.mouse('mouseMoved', r.rows[0].r.x + r.rows[0].r.w / 2, r.rows[0].r.y + r.rows[0].r.h / 2); await sleep(1200);
    const pv = await rects(page, `(() => { const P = window.__shot; const c = [...document.querySelectorAll('body *')].filter((e) => { const b = e.getBoundingClientRect(); return b.left > 1200 && b.width > 150 && b.height > 80 && /width/.test(e.innerText || '') && /value/.test(e.innerText || '') && e.children.length < 40; }).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return c ? { r: P.rect(c), text: c.innerText.replace(/\\s+/g, ' '), inputs: ['width', 'height', 'text', 'text_1', 'seed', 'unet_name', 'clip_name', 'vae_name', 'lora_name', 'value'].filter((k) => c.innerText.split(/\\s+/).includes(k)) } : null; })()`);
    console.log(`\n  悬停预览：${JSON.stringify(pv)}`);
    if (!pv || pv.inputs.length !== 10) throw new Error('悬停之后右边没有列出 10 个输入的预览：' + JSON.stringify(pv));
    await page.mouse('mouseMoved', r.rows[0].r.x + r.rows[0].r.w / 2 + 1, r.rows[0].r.y + r.rows[0].r.h / 2 + 1); await sleep(300);
    const clip = { x: Math.round(r.d.x - 60), y: Math.round(r.d.y - 60), width: Math.round(pv.r.x + pv.r.w + 30 - (r.d.x - 60)), height: Math.round(Math.min(VP[1], r.d.y + 720) - (r.d.y - 60)) };
    return shot(page, clip, 't2t-search-blueprint', [
      { kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber },
      { kind: 'box', x: pv.r.x - 4, y: pv.r.y - 4, w: pv.r.w + 8, h: pv.r.h + 8, color: C.green },
    ]);
  } },
  /** 第 35 步：回车，方块跟着鼠标走，放到画布中间点一下（真实放下）：标题 Anima T2T，10 样控件都是发布时的值，width / height 是数字 1024 */
  't2t-instance-placed': { fresh: true, viewport: VP, before: () => installT2T({ blueprint: true }), after: removeT2T, async run(page) {
    await t2tBlankView(page);
    const at = { x: 200, y: 560 };
    const id = await addViaSearch(page, at, 'Anima T2T', [600, 150]);
    console.log(`\n  副本的 id ${id}（学习者照课文做是 ${T2T_SG}；节点 id 的计数器跨工作流接着数，机器上前面载过几张就往后走）`);
    const left = await settle(page, at.x + 60, at.y + 380);
    if (left.length) throw new Error('放下副本之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(T2T_SG)}, title: P.titleRect(${id}), text: document.querySelector('[data-node-id="${id}"]')?.innerText.replace(/\\s+/g, ' '), wv: app.graph._nodes.find((n) => String(n.id) === '${id}').widgets.map((w) => typeof w.value === 'string' ? w.value.slice(0, 18) : w.value), width: document.querySelector('[data-node-id="${id}"] [data-widget-name="width"] input')?.value, sgName: app.graph._nodes.find((n) => String(n.id) === '${id}').subgraph?.name })`);
    console.log(`\n  副本：${r.text}；widgets_values ${JSON.stringify(r.wv)}；width 数字框 ${r.width}`);
    if (r.sgName !== SUBGRAPH_NAME || r.wv.length !== 10 || r.width !== '1024' || !/进入子图/.test(r.text)) throw new Error('放下的副本不对：' + JSON.stringify(r));
    await page.call('place', 1, [600, 150], [420, 150]); await page.call('nextFrame');
    await page.parkMouse(1500, 980);
    const n2 = await rects(page, `({ n: ${N(id)}, title: P.titleRect(${id}), foot: P.textRect(/进入子图/) })`);
    return shot(page, cropAround(n2.n, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-instance-placed', [
      { kind: 'box', x: n2.title.x - 6, y: n2.title.y - 5, w: n2.title.w + 12, h: n2.title.h + 10, color: C.green },
      { kind: 'box', x: n2.foot.x - 8, y: n2.foot.y - 5, w: n2.foot.w + 16, h: n2.foot.h + 10, color: C.blue },
    ]);
  } },
  /** 第 36 步：在方块左边的空白处双击、输 ResolutionSelector：第一条 分辨率选择器 */
  't2t-search-resolution': { fresh: true, viewport: VP, async run(page) {
    return searchShot(page, 't2t-search-resolution', t2tWorkflow(35), 'ResolutionSelector', /^分辨率选择器/, { blank: [120, 420], view: 't2t' });
  } },
  /** 第 37 步：回车，放到 Anima T2T 左边点一下（真实放下）：宽高比 1:1 (Square)、百万像素 1.00、尺寸 1024 × 1024，右边「宽度」「高度」两个圆点 */
  't2t-resolution-placed': { fresh: true, viewport: VP, async run(page) {
    const at = await t2tView(page, t2tWorkflow(35));
    const id = await addViaSearch(page, at, 'ResolutionSelector', [250, 320]);
    if (id !== String(T2T_RS)) throw new Error(`分辨率选择器 的 id 是 ${id}，不是 ${T2T_RS}`);
    const left = await settle(page, 1500, 950);
    if (left.length) throw new Error('放下 分辨率选择器 之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ rs: ${N(T2T_RS)}, sg: ${N(T2T_SG)}, w: ${S(`${T2T_RS}-out-0`)}, h: ${S(`${T2T_RS}-out-1`)}, wv: app.graph._nodes.find((n) => String(n.id) === '${T2T_RS}').widgets.map((w) => w.value), adv: app.graph._nodes.find((n) => String(n.id) === '${T2T_RS}').showAdvanced ?? false, text: document.querySelector('[data-node-id="${T2T_RS}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  分辨率选择器：${r.text}；widgets_values ${JSON.stringify(r.wv)}；showAdvanced ${r.adv}`);
    if (r.wv[0] !== '1:1 (Square)' || Number(r.wv[1]) !== 1 || !/1024 × 1024/.test(r.text) || r.adv) throw new Error('刚放下的 分辨率选择器 不对：' + JSON.stringify(r));
    const color = await page.call('slotColor', `${T2T_RS}-out-0`) || C.blue;
    return shot(page, cropAround(union(r.rs, r.sg), { pad: 60, minW: 900, minH: 600 }, VP), 't2t-resolution-placed', [dotPin(r.w, '①', color), dotPin(r.h, '②', color)]);
  } },
  /** 第 38 步：点「显示高级输入」、把「倍数」改成 16（真实点击 / 输入）：多出一栏「倍数」显示 16，尺寸那行还是 1024 × 1024 */
  't2t-resolution-multiple': { fresh: true, viewport: VP, async run(page) {
    await t2tView(page, t2tWorkflow(37));
    const adv = await clickAdvanced(page, T2T_RS, 'multiple');
    const before = await page.evaluate(`String(window.__shot.widget(${T2T_RS}, 'multiple'))`);
    await typeWidget(page, T2T_RS, 'multiple', 16);
    const left = await settle(page, 1500, 950);
    if (left.length) throw new Error('填完「倍数」后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ rs: ${N(T2T_RS)}, mult: ${W(T2T_RS, 'multiple')}, text: document.querySelector('[data-node-id="${T2T_RS}"]')?.innerText.replace(/\\s+/g, ' '), wv: app.graph._nodes.find((n) => String(n.id) === '${T2T_RS}').widgets.map((w) => w.value) })`);
    console.log(`\n  显示高级输入：${JSON.stringify(adv)}；倍数 ${before} → ${r.wv[2]}；${r.text}`);
    if (Number(r.wv[2]) !== 16 || !/1024 × 1024/.test(r.text)) throw new Error('倍数没改成 16 或尺寸变了：' + JSON.stringify(r));
    return shot(page, cropAround(r.rs, { pad: 80, minW: 900, minH: 600 }, VP), 't2t-resolution-multiple', [...rowPin(r.mult, '①', C.green)]);
  } },
  /** 第 39 步：在 Anima T2T 右边的空白处双击、输 SaveImage：第一条 保存图像 */
  't2t-search-save': { fresh: true, viewport: VP, async run(page) {
    return searchShot(page, 't2t-search-save', t2tWorkflow(38), 'SaveImage', /^保存图像 舒适 基础/, { blank: [1270, 600], view: 't2t' });
  } },
  /** 第 40 步：回车，放到 Anima T2T 右边点一下（真实放下）：左边「图片」输入圆点空着，文件名前缀 还是默认值 */
  't2t-save-placed': { fresh: true, viewport: VP, async run(page) {
    const at = await t2tView(page, t2tWorkflow(38));
    const id = await addViaSearch(page, at, 'SaveImage', [1000, 150]);
    if (id !== String(T2T_SAVE)) throw new Error(`保存图像 的 id 是 ${id}，不是 ${T2T_SAVE}`);
    const left = await settle(page, 1500, 950);
    if (left.length) throw new Error('放下 保存图像 之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ save: ${N(T2T_SAVE)}, sg: ${N(T2T_SG)}, in: ${S(`${T2T_SAVE}-in-0`)}, prefix: ${W(T2T_SAVE, 'filename_prefix')}, wv: app.graph._nodes.find((n) => String(n.id) === '${T2T_SAVE}').widgets.map((w) => w.value), link: app.graph._nodes.find((n) => String(n.id) === '${T2T_SAVE}').inputs[0].link, size: app.graph._nodes.find((n) => String(n.id) === '${T2T_SAVE}').size })`);
    console.log(`\n  保存图像：前缀 ${JSON.stringify(r.wv)}，图片 口接着 ${r.link}，size ${JSON.stringify(r.size)}`);
    if (r.wv[0] !== 'ComfyUI' || r.link != null) throw new Error('刚放下的 保存图像 不对：' + JSON.stringify(r));
    return shot(page, cropAround(union(r.save, r.sg), { pad: 60, minW: 900, minH: 600 }, VP), 't2t-save-placed', [dotPin(r.in, '①', await page.call('slotColor', `${T2T_SAVE}-in-0`) || C.blue, 'left')]);
  } },
  /** 第 41 步：从 分辨率选择器 的「宽度」圆点按住拖到 Anima T2T 的 width 那一栏上松手（真实拖动）：width 那栏的数字框变成输入圆点 */
  't2t-link-width': { fresh: true, viewport: VP, async run(page) {
    return dragToWidgetT2T(page, 't2t-link-width', 40, `${T2T_RS}-out-0`, T2T_SG, 'width');
  } },
  /** 第 42 步：「高度」也连到 height（真实拖动）：两条线从 分辨率选择器 过来 */
  't2t-link-height': { fresh: true, viewport: VP, async run(page) {
    return dragToWidgetT2T(page, 't2t-link-height', 41, `${T2T_RS}-out-1`, T2T_SG, 'height');
  } },
  /** 第 43 步：Anima T2T 的「图像」拖到 保存图像 的「图片」圆点上松手（真实拖动）：一条蓝色的线 */
  't2t-link-image': { fresh: true, viewport: VP, async run(page) {
    await t2tView(page, t2tWorkflow(42));
    await blurWidget(page);
    const d = await rects(page, `({ out: ${S(`${T2T_SG}-out-0`)}, inn: ${S(`${T2T_SAVE}-in-0`)} })`);
    const before = await page.evaluate(`app.graph.links.size`);
    await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 }); await sleep(800);
    const st = JSON.parse(await page.evaluate(`JSON.stringify({ links: app.graph.links.size, from: String(app.graph.links.get(app.graph._nodes.find((n) => String(n.id) === '${T2T_SAVE}').inputs[0].link)?.origin_id), popups: window.__shot.overlays().length })`));
    if (st.links !== before + 1 || st.from !== String(T2T_SG) || st.popups) throw new Error(`图像 → 图片 没连上：${JSON.stringify(st)}`);
    console.log(`\n  图像 → 图片：连线 ${st.links}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    const r = await rects(page, `({ sg: ${N(T2T_SG)}, save: ${N(T2T_SAVE)}, out: ${S(`${T2T_SG}-out-0`)}, inn: ${S(`${T2T_SAVE}-in-0`)} });`);
    const color = await page.call('slotColor', `${T2T_SG}-out-0`) || C.blue;
    return shot(page, cropAround(union(r.sg, r.save), { pad: 70, minW: 900, minH: 600 }, VP), 't2t-link-image', [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')]);
  } },
  /** 第 44 步：点 保存图像 的「文件名前缀」、Ctrl+A、输 Anima/T2T、回车（真实输入） */
  't2t-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    await t2tView(page, t2tWorkflow(43));
    await typeWidget(page, T2T_SAVE, 'filename_prefix', PREFIX_T2T);
    const left = await settle(page, 1500, 950);
    if (left.length) throw new Error('填完前缀后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ save: ${N(T2T_SAVE)}, prefix: ${W(T2T_SAVE, 'filename_prefix')}, shown: document.querySelector('[data-node-id="${T2T_SAVE}"] [data-widget-name="filename_prefix"] input')?.value })`);
    console.log(`\n  文件名前缀：${r.shown}`);
    if (r.shown !== PREFIX_T2T) throw new Error('文件名前缀没显示 ' + PREFIX_T2T + '：' + JSON.stringify(r));
    return shot(page, cropAround(r.save, { pad: 100, minW: 900, minH: 600 }, VP), 't2t-filename-prefix', [...rowPin(r.prefix, '①', C.green)]);
  } },
  /** 第 44 步末的整幅画布：T2T 搭完的样子，三个节点、三条线 */
  't2t-canvas-new': { fresh: true, viewport: VP, async run(page) {
    await t2tView(page, t2tWorkflow(44));
    const s = await rects(page, `({ rs: ${N(T2T_RS)}, sg: ${N(T2T_SG)}, save: ${N(T2T_SAVE)}, links: app.graph.links.size, panel: P.t2tPanelRect(), tabs: P.tabs() })`);
    if (s.links !== 3 || s.save.x + s.save.w > s.panel.x) throw new Error('T2T 搭完的样子不对：' + JSON.stringify(s));
    await page.parkMouse(1500, 980);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(Math.max(s.sg.y + s.sg.h, s.save.y + s.save.h) + 120)) }, 't2t-canvas-new');
  } },
  /** 第 45–46 步：点「运行」（真实出图，约 30 秒），顶栏按钮在转、「1 个活动任务」，画布上没有进度条；产物存成 t2t-result，和 01-01 那张（output/Anima/L0_00001_.png）逐字节比 */
  't2t-running': { fresh: true, viewport: VP, async run(page) {
    return t2tRunShot(page, 't2t-running', 44, { resultId: 't2t-result', ref: join(OUTPUT_DIR, 'Anima', 'L0_00001_.png'), expect: { bool: false } });
  } },
  /** 第 47 步：点 Anima T2T 上的开关（真实点击）：滑块挪到右边，轨道变蓝 */
  't2t-switch-on': { fresh: true, viewport: VP, async run(page) {
    return switchShot(page, 't2t-switch-on', 44, false);
  } },
  /** 第 48–49 步：再点「运行」（真实出图，8 步），开关开着；产物存成 t2t-turbo，和 01-02 的 Turbo 单图参照（figures-out/t10-refs/turbo.png）逐字节比 */
  't2t-running-turbo': { fresh: true, viewport: VP, async run(page) {
    return t2tRunShot(page, 't2t-running-turbo', 47, { resultId: 't2t-turbo', ref: join(REFS_DIR, 'turbo.png'), minProgress: 0.2, expect: { bool: true, steps: 8, cfg: 1, lora: true } });
  } },
  /** 第 50 步：再点一下开关，关上（真实点击）：滑块回到左边 */
  't2t-switch-off': { fresh: true, viewport: VP, async run(page) {
    return switchShot(page, 't2t-switch-off', 49, true);
  } },
  // ---------- 03-04 的步骤图（l4-*，2026-12-04）：另存 L4、进子图露五个口、三条放大路线、列表扫降噪、今日基线 ----------
  // 起点是学习者照 03-03 存下的 T2T（l4-stage.mjs 内嵌的 T2T_BASE），各步的工作流状态由 l4Stage(step) 给。
  // 走真实路径的：侧栏「工作流」点 T2T、右键「另存为」L4、点「进入子图」、点 × 收「工作流」面板、拖画布、把内层圆点拖到括号灰点上（五次）、括号上滚轮、
  // 双击括号右边的名字改显示名（Slot name 小框，四次）、点面包屑回外面、空白处滚轮缩小、搜索框加节点（回车前不动鼠标、放下时挪差值再点）、拖线（圆点到圆点、
  // 拖到控件行上变输入口）、下拉点选（鼠标停在选项上）、数字框 Ctrl+A 输入回车、「显示高级输入」、种子菜单选「固定值」、拔线（Esc 之后数字框回来）、Delete 删节点。
  // 服务端：installL4 / removeL4 管学习者的 T2T.json 和另存写出来的 L4.json；这一课不发布蓝图，作者的 subgraphs/Anima T2T.json（68c229a0…）不动。
  // 四次真出图走 Run 栏「运行」（l4RunShot）：路线 A 出图前 POST /free（底图重出，Anima T2T 上有进度条），B / C / 扫描不清缓存（底图走缓存，进度条在外面的 K采样器 上）；
  // 产物 output/Anima/L4_*.png 拍完删，另存 figures-out/l4-front/<tag>/ 给票 26 对照；扫描的拼图另存 figures-out/l4-denoise-grid/ 进站。
  // 坑（comfyui 技能 §6 第 40 / 41 条）：括号灰点容差 ±5 px；面板拖宽把手压在 加载VAE 圆点旁；改名小框是 div.graphdialog；放下节点后紧接着的双击不开搜索框；节点四角隐形拖角。

  /** 第 1 步：点侧栏「工作流」，再点列表里的 T2T：三个节点、Anima T2T 右边只有一个 图像 圆点；面板和右侧面板都开着 */
  'l4-open-t2t': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    const r = await openT2TPanelL4(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}；视图 ${r.ds.scale.toFixed(3)}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 'l4-open-t2t', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 2 步：在 T2T 的标签页上点右键「另存为」、输 L4 回车（真实的另存为，写 workflows/L4.json，after 钩子删）：多出叫 L4 的标签页，T2T 的还在；面板里两行都在 */
  'l4-tab-l4': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    const r = await l4SavedAsL4(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL4.y + r.rowL4.h + 40) }, 'l4-tab-l4', [
      { kind: 'box', x: r.l4.x - 4, y: -1, w: r.l4.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowT2T.x + 2, y: r.rowT2T.y + 2, w: r.rowT2T.w - 4, h: r.rowT2T.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL4.x + 2, y: r.rowL4.y + 2, w: r.rowL4.w - 4, h: r.rowL4.h - 4, color: C.green },
    ]);
  } },

  /** 第 3 步：看一眼 Anima T2T 最下面一栏的开关（另存之后的那份，真实路径第 1–2 步）：关着（框出），unet_name 是 anima-base-v1.0 */
  'l4-switch-off': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    await l4Steps1to6(page, 2);
    const r = await rects(page, `({ sg: ${N(L4_SG_ID)}, sw: P.domRect('[data-node-id="${L4_SG_ID}"] [data-widget-name="value"] button[role=switch]'), state: document.querySelector('[data-node-id="${L4_SG_ID}"] [data-widget-name="value"] button[role=switch]')?.getAttribute('data-state'), value: P.widget(${L4_SG_ID}, 'value'), unet: String(P.widget(${L4_SG_ID}, 'unet_name')), ov: P.overlays().map((o) => o.text.slice(0, 30)) })`);
    if (r.value !== false || r.state !== 'unchecked' || r.unet !== 'anima-base-v1.0.safetensors' || r.ov.length) throw new Error('开关不是关着的 / unet_name 不对：' + JSON.stringify(r));
    console.log(`\n  开关 ${r.state}，unet_name ${r.unet}`);
    return shot(page, l4Crop(r.sg, { pad: 80, minW: 900, minH: 600 }, VP), 'l4-switch-off', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.amber }, pinBeside(r.sw, '①', C.amber, 'right')]);
  } },

  /** 第 4 步：点「进入子图」（真实点击）：56% 的适应视图，三个加载器被「工作流」面板压着只露一截，括号在右侧面板后面 */
  'l4-subgraph-inside': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    await l4Steps1to6(page, 4);
    const s = await l4Inside(page);
    const vae = s.dots.vae.x, panel = s.leftPanel.x + s.leftPanel.w, br = s.slots[0].screen.x;
    if (!(s.scale > 0.5 && s.scale < 0.62) || vae > panel + 20 || br < s.right.x) throw new Error(`进子图后的样子不对：缩放 ${s.scale.toFixed(3)}，VAE 圆点 x ${vae.toFixed(0)}，面板右缘 ${panel.toFixed(0)}，括号 x ${br.toFixed(0)}，右侧面板 ${s.right.x}`);
    console.log(`\n  进子图：缩放 ${s.scale.toFixed(3)}，括号圆点 x ${br.toFixed(0)}（右侧面板 ${s.right.x.toFixed(0)}），加载VAE 的 VAE 圆点 x ${vae.toFixed(0)}（面板右缘 ${panel.toFixed(0)}）`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-subgraph-inside', []);
  } },

  /** 第 5 步：点「工作流」面板右上角的 ×（真实点击）：面板收起，画布从窗口左缘开始，三个加载器露出右边一截 */
  'l4-sidebar-closed-inside': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    await l4Steps1to6(page, 5);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-sidebar-closed-inside', []);
  } },

  /** 第 6 步：在画布下方的空白处按住左键往左拖（真实拖动 300 px）：括号整个露在右侧面板左边（框出），加载VAE 的 VAE 圆点还在图标栏右边 */
  'l4-canvas-shifted-inside': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    const { s6 } = await l4Steps1to6(page, 6);
    const b = bracketRect(s6);
    if (b.x + b.w > s6.right.x) throw new Error('括号没露出来');
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-canvas-shifted-inside', [{ kind: 'box', x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8, color: C.green }, label(80, 880, `画布往左拖了 ${L4_DRAG} px：17 个节点整体往左挪`, C.amber, '输出括号从右侧面板后面露出来；加载VAE 右边的 VAE 圆点还在图标栏右边')]);
  } },

  /** 第 6 步之后的括号近景（真实 56% 的视图）：括号里只有一行 图像，下面一个灰点（编号 1）；K采样器 右边的 Latent 圆点（编号 2） */
  'l4-output-bracket': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    const { s6 } = await l4Steps1to6(page, 6);
    const ks = s6.dots.ks;
    const clip = insideClip(s6, union(bracketRect(s6), { x: ks.x - 6, y: ks.y - 6, w: 12, h: 12 }, s6.nodes.dec), { pad: 60, minW: 1000, minH: 500 });
    const col = await slotColors(page, ['32-out-0', '31-out-0']);
    console.log(`\n  灰点 (${s6.empty.screen.x.toFixed(0)}, ${s6.empty.screen.y.toFixed(0)})，图像 圆点 (${s6.slots[0].screen.x.toFixed(0)}, ${s6.slots[0].screen.y.toFixed(0)})`);
    return shot(page, clip, 'l4-output-bracket', [pin(s6.empty.screen.x + 34, s6.empty.screen.y + 24, '①', C.amber), dotPin({ x: ks.x, y: ks.y, w: ks.w, h: ks.h }, '②', col['31-out-0'] || C.pink), pin(s6.slots[0].screen.x - 36, s6.slots[0].screen.y, '③', col['32-out-0'] || C.blue)]);
  } },

  /** 第 7–11 步：把 K采样器 的 Latent / 切换 的 输出 / Positive 的 条件 / Negative 的 条件 / 加载VAE 的 VAE 依次拖到括号最下面的灰点上松手（真实拖动）：括号里多一行，灰点下移 */
  'l4-link-latent-output': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return outputLinkShot(page, 'l4-link-latent-output', 0); } },
  'l4-link-model-output': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return outputLinkShot(page, 'l4-link-model-output', 1); } },
  'l4-link-positive-output': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return outputLinkShot(page, 'l4-link-positive-output', 2); } },
  'l4-link-negative-output': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return outputLinkShot(page, 'l4-link-negative-output', 3); } },
  'l4-link-vae-output': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return outputLinkShot(page, 'l4-link-vae-output', 4); } },

  /** 第 12 步：鼠标放到括号上滚轮向上滚六格（真实滚轮，56% → 99%）：括号占画面右边一条，六行的字看得清，灰点在最下面 */
  'l4-bracket-zoomed': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    const s = await l4ZoomedSix(page);
    if (s.slots.length !== 6 || !s.empty || s.slots[0].screen.x + 10 + 105 * s.scale > s.right.x) throw new Error('滚轮之后括号不对：' + JSON.stringify({ n: s.slots.length, scale: s.scale }));
    const b = bracketRect(s);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.floor(s.right.x) - CANVAS_MIN.x, height: Math.min(VP[1], Math.ceil(b.y + b.h + 120)) - CANVAS_MIN.y }, 'l4-bracket-zoomed', [{ kind: 'box', x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8, color: C.green }]);
  } },

  /** 第 13 步：双击括号右边 LATENT 那几个字（真实双击）：括号右边弹出 Slot name 小框，LATENT 已全选（框出），右边一个 OK */
  'l4-rename-input': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    await l4ZoomedSix(page);
    const r = await renameSlotL4(page, 1, 'latent', { dialogShot: 'l4-rename-input' });
    console.log(`\n  小框「${r.dialog.text}」输入框 ${JSON.stringify(r.dialog.value)}，OK ${r.dialog.ok ? `${Math.round(r.dialog.ok.x)}–${Math.round(r.dialog.ok.right)}` : '出窗口'}`);
    return r.png;
  } },
  /** 第 14 / 15 / 16 / 17 步：输名字回车（真实输入）：那一行的字变成 latent / model / positive / negative，小框没了 */
  'l4-rename-latent': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return renameDoneShot(page, 'l4-rename-latent', [[1, 'latent']]); } },
  'l4-rename-model': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return renameDoneShot(page, 'l4-rename-model', [[1, 'latent'], [2, 'model']]); } },
  'l4-rename-positive': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return renameDoneShot(page, 'l4-rename-positive', [[1, 'latent'], [2, 'model'], [3, 'positive']]); } },
  'l4-rename-negative': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) { return renameDoneShot(page, 'l4-rename-negative', [[1, 'latent'], [2, 'model'], [3, 'positive'], [4, 'negative']]); } },

  /** 第 18 步：点面包屑上的 L4 回到外面（真实点击）：Anima T2T 右边从上到下六个圆点 图像、latent、model、positive、negative、VAE（框出后五个），方块高了 100 */
  'l4-node-outputs': { fresh: true, viewport: VP, before: installL4, after: removeL4, async run(page) {
    await l4ZoomedSix(page);
    for (const [idx, to] of [[1, 'latent'], [2, 'model'], [3, 'positive'], [4, 'negative']]) await renameSlotL4(page, idx, to);
    const r = await l4BackOutside(page);
    const five = union(...r.dots.slice(1));
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, l4Crop(r.sg, { pad: 80, minW: 900, minH: 600 }, VP), 'l4-node-outputs', [{ kind: 'box', x: five.x - 8, y: five.y - 8, w: five.w + 16, h: five.h + 16, color: C.green }]);
  } },

  /** 第 18 步的整幅：还是 分辨率选择器、Anima T2T、保存图像 三个节点（T2T 存下时的视图），Anima T2T 右边多了五个圆点（框出） */
  'l4-canvas-outputs': { fresh: true, viewport: VP, async run(page) {
    await l4T2TView(page, 18);
    const r = await rects(page, `({ sg: ${N(L4_SG_ID)}, rs: ${N(L4_RS_ID)}, save: ${N(L4_SAVE_ID)}, dots: [0, 1, 2, 3, 4, 5].map((i) => P.slotRect(${L4_SG_ID}, '${L4_SG_ID}-out-' + i)), outs: app.graph._nodes.find((n) => String(n.id) === '${L4_SG_ID}').outputs.map((o) => o.name + (o.label ? '(' + o.label + ')' : '')) })`);
    if (r.dots.filter(Boolean).length !== 6) throw new Error('副本右边不是六个圆点：' + JSON.stringify(r.dots));
    console.log(`\n  副本的口：${r.outs.join(' / ')}；视图 ${T2T_VIEW.scale.toFixed(3)}`);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    const five = union(...r.dots.slice(1));
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(Math.max(r.sg.y + r.sg.h, r.save.y + r.save.h, r.rs.y + r.rs.h) + 120)) }, 'l4-canvas-outputs', [{ kind: 'box', x: five.x - 8, y: five.y - 8, w: five.w + 16, h: five.h + 16, color: C.green }]);
  } },

  /** 第 19 步：在空白处滚轮向下滚两下（真实滚轮）：三个节点变小，Anima T2T 上方和右边空出地方 */
  'l4-zoomed-out': { fresh: true, viewport: VP, async run(page) {
    await l4T2TView(page, 18, { panel: true });
    const at = { x: 1250, y: 300 }; // 右侧面板（1291 起）左边、三个节点右上方的空白画布
    const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${at.x}, ${at.y}); return el ? el.tagName + ' w=' + Math.round(el.getBoundingClientRect().width) + (el.closest('[data-node-id], button') ? ' node/button' : '') : 'none'; })()`);
    if (!/^CANVAS w=1\d{3}$/.test(hit)) throw new Error(`(${at.x}, ${at.y}) 不是空白画布：${hit}`);
    const before = await page.evaluate(`app.canvas.ds.scale`);
    await page.mouse('mouseMoved', at.x, at.y);
    for (let i = 0; i < 2; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: at.x, y: at.y, deltaX: 0, deltaY: 120 }); await sleep(200); }
    await sleep(700);
    const s = await rects(page, `({ sg: ${N(L4_SG_ID)}, rs: ${N(L4_RS_ID)}, save: ${N(L4_SAVE_ID)}, scale: app.canvas.ds.scale, zoom: P.textRect(/^\\d+%$/) })`);
    if (!(before * 0.85 > s.scale && s.scale > before * 0.78)) throw new Error(`滚轮两下之后缩放 ${s.scale.toFixed(3)}（之前 ${before.toFixed(3)}），不是两格`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    console.log(`\n  缩小之后 ${s.zoom?.text}（${s.scale.toFixed(3)}），Anima T2T 顶 ${s.sg.y.toFixed(0)}，上方空出 ${Math.round(s.sg.y - 44)} px`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-zoomed-out', [label(80, 930, `滚轮向下两下：82% → ${s.zoom?.text || `${Math.round(s.scale * 100)}%`}`, C.amber, '三个节点变小，Anima T2T 上方和右边空出地方')]);
  } },

  /** 第 20 / 22 / 26 / 33 / 39 / 43 / 50 / 59 / 63 步：在空白处双击、输类名（真实输入），截搜索框：第一条框出；Escape 收掉 */
  'l4-search-upscale-loader': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-upscale-loader', 20, 'UpscaleModelLoader', /^加载放大模型/, l4Pos('upmodel'), { around: [L4_SG_ID] }); } },
  /** 第 21 步：加载放大模型 放到 Anima T2T 正上方（搜索框回车、挪过去点一下）：模型名称 已经是 4x_IllustrationJaNai_V1_ESRGAN_135k.pth；右边一个 放大模型 圆点 */
  'l4-upscale-loader-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 21, 'UpscaleModelLoader', l4Pos('upmodel'), { around: [L4_SG_ID] });
    if (a.fin.value.model_name !== UPSCALER) throw new Error(`加载放大模型 的模型名称 是 ${JSON.stringify(a.fin.value.model_name)}，不是自动选中那个`);
    const r = await rects(page, `({ n: ${N(a.id)}, out: ${S(`${a.id}-out-0`)}, model: ${W(a.id, 'model_name')}, sg: ${N(L4_SG_ID)} })`);
    return shot(page, l4Crop(union(r.n, { x: r.sg.x, y: r.sg.y - 10, w: r.sg.w, h: 50 }), { pad: 70, minW: 1000, minH: 500 }, VP), 'l4-upscale-loader-placed', [dotPin(r.out, '①', (await page.call('slotColor', `${a.id}-out-0`)) || C.blue), ...rowPin(r.model, '②', C.green)]);
  } },
  'l4-search-upscale-image': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-upscale-image', 22, 'ImageUpscaleWithModel', /^使用模型放大图像/, l4Pos('upimg'), { around: [L4_ID.upmodel] }); } },
  /** 第 23 步：使用模型放大图像 放到 加载放大模型 右边：左边 放大模型、图像 两个圆点，右边一个 图像 圆点，节点上还没有图 */
  'l4-upscale-image-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 23, 'ImageUpscaleWithModel', l4Pos('upimg'), { around: [L4_ID.upmodel] });
    const r = await rects(page, `({ n: ${N(a.id)}, up: ${S(`${a.id}-in-0`)}, img: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)}, loader: ${N(L4_ID.upmodel)}, imgEl: P.domRect('[data-node-id="${a.id}"] img') })`);
    if (r.imgEl) throw new Error('刚加的 使用模型放大图像 上已经有图');
    return shot(page, l4Crop(union(r.n, r.loader), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-upscale-image-placed', [dotPin(r.up, '①', C.blue, 'left'), pinNear(r.img, 16, '②', C.blue, 'left'), dotPin(r.out, '③', C.blue)]);
  } },
  /** 第 24 / 25 步：加载放大模型 的 放大模型 连到 使用模型放大图像 的 放大模型；Anima T2T 的 图像 连到 使用模型放大图像 的 图像（真实拖动） */
  'l4-link-upscale-model': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-upscale-model', 24, `${L4_ID.upmodel}-out-0`, `${L4_ID.upimg}-in-0`)).png; } },
  'l4-link-image-upscale': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-image-upscale', 25, `${L4_SG_ID}-out-0`, `${L4_ID.upimg}-in-1`, { extraIds: [L4_ID.upmodel], outLinks: 2 })).png; } },
  'l4-search-scale-pixels': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-scale-pixels', 26, 'ImageScaleToTotalPixels', /^缩放图像（像素）/, l4Pos('scale'), { around: [L4_ID.upimg] }); } },
  /** 第 27 步：缩放图像（像素） 放到 使用模型放大图像 右边：中间两栏 缩放算法 nearest-exact、像素数量 1.00，底部一个「显示高级输入」按钮 */
  'l4-scale-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 27, 'ImageScaleToTotalPixels', l4Pos('scale'), { around: [L4_ID.upimg] });
    if (a.fin.value.upscale_method !== 'nearest-exact' || a.fin.value.megapixels !== 1 || a.fin.showAdvanced) throw new Error(`缩放图像（像素） 刚加上的默认值不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, up: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, method: ${W(a.id, 'upscale_method')}, mp: ${W(a.id, 'megapixels')}, btn: P.domRect('[data-node-id="${a.id}"] [data-testid=advanced-inputs-button]'), upimg: ${N(L4_ID.upimg)} })`);
    if (!r.btn?.w) throw new Error('缩放图像（像素） 底部没有「显示高级输入」按钮');
    return shot(page, l4Crop(union(r.n, { x: r.upimg.x, y: r.upimg.y, w: r.upimg.w, h: r.upimg.h }), { pad: 70, minW: 1000, minH: 500 }, VP), 'l4-scale-placed', [...rowPin(r.method, '①', C.green), ...rowPin(r.mp, '②', C.green), abovePin(r.btn, '③', C.amber)]);
  } },
  /** 第 28 步：使用模型放大图像 的 图像 连到 缩放图像（像素） 的 图像 */
  'l4-link-upscale-scale': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-upscale-scale', 28, `${L4_ID.upimg}-out-0`, `${L4_ID.scale}-in-0`, { extraIds: [L4_ID.upmodel] })).png; } },
  /** 第 29 步：点 缩放算法 的下拉框（真实点击），鼠标停在 lanczos 上：五项 nearest-exact、bilinear、area、bicubic、lanczos；点它 */
  'l4-scale-method': { fresh: true, viewport: VP, async run(page) {
    await l4Focus(page, 29, [L4_ID.scale, L4_ID.upimg], `({ n: ${N(L4_ID.scale)} })`, { pad: 80 });
    return (await selectComboL4(page, L4_ID.scale, 'upscale_method', 'lanczos', { hoverShot: 'l4-scale-method' })).png;
  } },
  /** 第 30 步：点 像素数量、Ctrl+A、输 2.25、回车（真实输入） */
  'l4-scale-megapixels': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-scale-megapixels', 30, L4_ID.scale, 'megapixels', '2.25', { extraIds: [L4_ID.upimg] }); } },
  /** 第 31 步：点「显示高级输入」（真实点击）：多出一栏 分辨率步数 1，带一圈蓝色；按钮变成「隐藏高级输入」 */
  'l4-scale-advanced': { fresh: true, viewport: VP, async run(page) { return (await clickAdvancedShot(page, L4_ID.scale, 'resolution_steps', 'l4-scale-advanced', [L4_ID.upimg])).png; } },
  /** 第 32 步：点 分辨率步数、Ctrl+A、输 16、回车 */
  'l4-scale-steps': { fresh: true, viewport: VP, async run(page) {
    await l4Focus(page, 32, [L4_ID.scale, L4_ID.upimg], `({ n: ${N(L4_ID.scale)}, upimg: ${N(L4_ID.upimg)} })`, { pad: 80, minW: 1000 });
    await typeWidget(page, L4_ID.scale, 'resolution_steps', '16');
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(L4_ID.scale)}, w: ${W(L4_ID.scale, 'resolution_steps')}, m: ${W(L4_ID.scale, 'upscale_method')}, mp: ${W(L4_ID.scale, 'megapixels')}, upimg: ${N(L4_ID.upimg)} })`);
    return shot(page, l4Crop(union(r.n, r.upimg), { pad: 80, minW: 1000, minH: 500 }, VP), 'l4-scale-steps', [...rowPin(r.m, '①', C.green), ...rowPin(r.mp, '②', C.green), ...rowPin(r.w, '③', C.green)]);
  } },
  'l4-search-save-a': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-save-a', 33, 'SaveImage', /^保存图像/, l4Pos('saveA'), { around: [L4_ID.scale], desc: '舒适' }); } },
  /** 第 34 步：保存图像 放到 缩放图像（像素） 右边：左边「图片」输入圆点空着，文件名前缀 一栏还是默认值 */
  'l4-save-a-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 34, 'SaveImage', l4Pos('saveA'), { around: [L4_ID.scale] });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')}, scale: ${N(L4_ID.scale)} })`);
    return shot(page, l4Crop(union(r.n, { x: r.scale.x + r.scale.w - 60, y: r.scale.y, w: 60, h: r.scale.h }), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-a-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 35 步：缩放图像（像素） 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-scale-save': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-scale-save', 35, `${L4_ID.scale}-out-0`, `${L4_ID.saveA}-in-0`, { outLinks: 1 })).png; } },
  /** 第 36 步：把文件名前缀改成 Anima/L4_A */
  'l4-prefix-a': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-prefix-a', 36, L4_ID.saveA, 'filename_prefix', PREFIX_A, { extraIds: [L4_ID.scale] }); } },
  /** 第 36 步的整幅：路线 A 搭完（Anima T2T 上方一排，图像 往上接到 使用模型放大图像） */
  'l4-canvas-route-a': { fresh: true, viewport: VP_WIDE, async run(page) {
    const r = await l4Canvas(page, 36, l4CanvasRects(ROUTE_A));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP_WIDE[0] - 100, VP_WIDE[1] - 60); await page.call('nextFrame');
    const box = union(...r.neu);
    return shot(page, r.clip, 'l4-canvas-route-a', [{ kind: 'box', x: box.x - 10, y: box.y - 10, w: box.w + 20, h: box.h + 20, color: C.green }]);
  } },
  /** 第 37 步：点「运行」（真实出图，先清缓存：底图重出，Anima T2T 蓝框 + 顶上细进度条，约 40 秒）；产物和 figures.py 重出的 l4b-route-a（像素数量 2.25）逐字节比，另存 figures-out/l4-front/l4-route-a/ */
  'l4-running-a': { fresh: true, viewport: VP, async run(page) {
    return l4RunShot(page, 'l4-running-a', 36, {
      progressNode: `${L4_SG_ID}:${IN_KS}`, minProgress: 0.4, free: true, extraIds: ROUTE_A, tag: 'l4-route-a',
      expect: (api, extra, check) => {
        const bad = []; const s = api[String(L4_ID.scale)]?.inputs || {};
        if (s.upscale_method !== 'lanczos' || s.megapixels !== 2.25 || s.resolution_steps !== 16) bad.push(`缩放图像（像素） ${JSON.stringify(s)}`);
        if (api[String(L4_ID.saveA)]?.inputs?.filename_prefix !== PREFIX_A) bad.push('保存图像 A 的前缀不对');
        if (String(api[String(L4_ID.upimg)]?.inputs?.image?.[0]) !== `${L4_SG_ID}:${IN_DEC}`) bad.push(`使用模型放大图像 的图像 来自 ${JSON.stringify(api[String(L4_ID.upimg)]?.inputs?.image)}`);
        check(/^L4_A_/, join(ROOT, 'figures-out', 'l4b', 'l4b-route-a_00001_.png'));
        const a = check(/^L4_A_/); if (a.size.width !== 1536 || a.size.height !== 1536) bad.push(`L4_A 是 ${a.size.width}×${a.size.height}`);
        return bad;
      },
    });
  } },

  'l4-search-latent-upscale': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-latent-upscale', 39, 'LatentUpscaleBy', /^缩放Latent（比例）/, l4Pos('latup'), { around: [L4_SAVE_ID, L4_SG_ID] }); } },
  /** 第 40 步：缩放Latent（比例） 放到 Anima T2T 右边、保存图像 下面：左边一个 Latent 圆点，中间两栏 缩放算法 nearest-exact、缩放比例 1.50，右边一个 Latent 圆点 */
  'l4-latent-upscale-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 40, 'LatentUpscaleBy', l4Pos('latup'), { around: [L4_SAVE_ID, L4_SG_ID] });
    if (a.fin.value.upscale_method !== 'nearest-exact' || a.fin.value.scale_by !== 1.5) throw new Error(`缩放Latent（比例） 刚加上的默认值不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, method: ${W(a.id, 'upscale_method')}, by: ${W(a.id, 'scale_by')}, save: ${N(L4_SAVE_ID)}, sg: ${N(L4_SG_ID)} })`);
    return shot(page, l4Crop(union(r.n, r.save, { x: r.sg.x, y: r.sg.y + r.sg.h - 40, w: r.sg.w, h: 40 }), { pad: 60, minW: 1000, minH: 600 }, VP), 'l4-latent-upscale-placed', [dotPin(r.inn, '①', C.pink, 'left'), ...rowPin(r.method, '②', C.green), ...rowPin(r.by, '③', C.green), dotPin(r.out, '④', C.pink)]);
  } },
  /** 第 41 步：Anima T2T 右边第二个圆点 latent 连到 缩放Latent（比例） 左边的 Latent */
  'l4-link-latent-upscale': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-latent-upscale', 41, `${L4_SG_ID}-out-1`, `${L4_ID.latup}-in-0`)).png; } },
  /** 第 42 步：点 缩放Latent（比例） 的 缩放算法 下拉框，鼠标停在 bislerp 上：五项 nearest-exact、bilinear、area、bicubic、bislerp；点它。缩放比例 1.50 不动 */
  'l4-latent-upscale-method': { fresh: true, viewport: VP, async run(page) {
    await l4Focus(page, 42, [L4_ID.latup, L4_SG_ID], `({ n: ${N(L4_ID.latup)} })`, { pad: 80 });
    return (await selectComboL4(page, L4_ID.latup, 'upscale_method', 'bislerp', { hoverShot: 'l4-latent-upscale-method' })).png;
  } },
  'l4-search-ksampler-b': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-ksampler-b', 43, 'KSampler', /^K采样器/, l4Pos('ksB'), { around: [L4_ID.latup] }); } },
  /** 第 44 步：K采样器 放到 缩放Latent（比例） 右边：种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线 */
  'l4-ksampler-b-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 44, 'KSampler', l4Pos('ksB'), { around: [L4_ID.latup] });
    if (a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 K采样器 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, latup: ${N(L4_ID.latup)}, text: document.querySelector('[data-node-id="${a.id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  K采样器（${a.id}）：${a.fin.widgets.join(' | ')}`);
    return shot(page, l4Crop(union(r.n, r.latup), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-ksampler-b-placed', []);
  } },
  /** 第 45–48 步：缩放Latent（比例） 的 Latent → K采样器 的 Latent图像；Anima T2T 的 model / positive / negative → 模型 / 正面条件 / 负面条件 */
  'l4-link-upscale-ksampler-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-upscale-ksampler-b', 45, `${L4_ID.latup}-out-0`, `${L4_ID.ksB}-in-3`)).png; } },
  'l4-link-model-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-model-b', 46, `${L4_SG_ID}-out-2`, `${L4_ID.ksB}-in-0`, { extraIds: [L4_ID.latup] })).png; } },
  'l4-link-positive-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-positive-b', 47, `${L4_SG_ID}-out-3`, `${L4_ID.ksB}-in-1`, { extraIds: [L4_ID.latup] })).png; } },
  'l4-link-negative-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-negative-b', 48, `${L4_SG_ID}-out-4`, `${L4_ID.ksB}-in-2`, { extraIds: [L4_ID.latup] })).png; } },
  /** 第 49 步：点种子框右边的按钮、点「固定值」、Esc；填 种子 42、步数 30、cfg 4、降噪 0.4（真实输入）：六栏 42、30、4.0、euler、simple、0.4，种子框右边是铅笔图标 */
  'l4-ksampler-b-params': { fresh: true, viewport: VP, async run(page) { return ksamplerParamsShot(page, 'l4-ksampler-b-params', 49, L4_ID.ksB, [L4_ID.latup]); } },
  'l4-search-decode-b': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-decode-b', 50, 'VAEDecode', /^VAE解码/, l4Pos('decB'), { around: [L4_ID.ksB] }); } },
  /** 第 51 步：VAE解码 放到 K采样器 右边：左边 Latent、vae 两个圆点，右边一个 图像 圆点 */
  'l4-decode-b-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 51, 'VAEDecode', l4Pos('decB'), { around: [L4_ID.ksB] });
    const r = await rects(page, `({ n: ${N(a.id)}, lat: ${S(`${a.id}-in-0`)}, vae: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)}, ks: ${N(L4_ID.ksB)} })`);
    return shot(page, l4Crop(union(r.n, { x: r.ks.x + r.ks.w - 60, y: r.ks.y, w: 60, h: r.ks.h }), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-decode-b-placed', [dotPin(r.lat, '①', C.pink, 'left'), pinNear(r.vae, 16, '②', C.pink, 'left'), dotPin(r.out, '③', C.blue)]);
  } },
  /** 第 52 / 53 步：K采样器 的 Latent 连到 VAE解码 的 Latent；Anima T2T 右边最下面的 VAE 连到 VAE解码 的 vae */
  'l4-link-ksampler-decode-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-ksampler-decode-b', 52, `${L4_ID.ksB}-out-0`, `${L4_ID.decB}-in-0`)).png; } },
  'l4-link-vae-decode-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-vae-decode-b', 53, `${L4_SG_ID}-out-5`, `${L4_ID.decB}-in-1`, { extraIds: [L4_ID.ksB] })).png; } },
  /** 第 54 步：保存图像 放到 VAE解码 右边：左边「图片」圆点空着，文件名前缀 还是默认值 */
  'l4-save-b-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 54, 'SaveImage', l4Pos('saveB'), { around: [L4_ID.decB, L4_ID.ksB] });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')}, dec: ${N(L4_ID.decB)} })`);
    return shot(page, l4Crop(union(r.n, r.dec), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-b-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 55 步：VAE解码 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-decode-save-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-decode-save-b', 55, `${L4_ID.decB}-out-0`, `${L4_ID.saveB}-in-0`, { extraIds: [L4_ID.ksB] })).png; } },
  /** 第 56 步：把文件名前缀改成 Anima/L4_B */
  'l4-prefix-b': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-prefix-b', 56, L4_ID.saveB, 'filename_prefix', PREFIX_B, { extraIds: [L4_ID.decB] }); } },
  /** 第 56 步的整幅：路线 B 搭完（Anima T2T 右边、保存图像 下面一排，四条线从 Anima T2T 右边的圆点过来） */
  'l4-canvas-route-b': { fresh: true, viewport: VP_WIDE, async run(page) {
    const r = await l4Canvas(page, 56, l4CanvasRects([...ROUTE_A, ...ROUTE_B]));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}`);
    await page.parkMouse(VP_WIDE[0] - 100, VP_WIDE[1] - 60); await page.call('nextFrame');
    const box = union(...r.neu.slice(4));
    return shot(page, r.clip, 'l4-canvas-route-b', [{ kind: 'box', x: box.x - 10, y: box.y - 10, w: box.w + 20, h: box.h + 20, color: C.green }]);
  } },
  /** 第 57 步：点「运行」（真实出图，不清缓存：底图走缓存，路线 B 的 K采样器 蓝框 + 进度条，Anima T2T 上没有进度条，约 80 秒）；产物和 figures-out/l4-hires/d040_00002_.png 逐字节比 */
  'l4-running-b': { fresh: true, viewport: VP, async run(page) {
    return l4RunShot(page, 'l4-running-b', 56, {
      progressNode: L4_ID.ksB, minProgress: 0.4, free: false, extraIds: ROUTE_B, tag: 'l4-route-b',
      expect: (api, extra, check) => {
        const bad = []; const k = api[String(L4_ID.ksB)]?.inputs || {};
        if (k.seed !== 42 || k.steps !== 30 || k.cfg !== 4 || k.denoise !== 0.4 || k.sampler_name !== 'euler' || k.scheduler !== 'simple') bad.push(`K采样器 B ${JSON.stringify(k)}`);
        for (const [inp, from] of [['latent_image', String(L4_ID.latup)], ['model', `${L4_SG_ID}:${IN_SWITCH}`], ['positive', `${L4_SG_ID}:${IN_POS}`], ['negative', `${L4_SG_ID}:${IN_NEG}`]]) if (String(k[inp]?.[0]) !== from) bad.push(`K采样器 B 的 ${inp} 来自 ${JSON.stringify(k[inp])}，不是 ${from}`);
        const d = api[String(L4_ID.decB)]?.inputs || {}; if (String(d.vae?.[0]) !== `${L4_SG_ID}:${IN_VAE}` || String(d.samples?.[0]) !== String(L4_ID.ksB)) bad.push(`VAE解码 B ${JSON.stringify(d)}`);
        const u = api[String(L4_ID.latup)]?.inputs || {}; if (u.upscale_method !== 'bislerp' || u.scale_by !== 1.5 || String(u.samples?.[0]) !== `${L4_SG_ID}:${IN_KS}`) bad.push(`缩放Latent（比例） ${JSON.stringify(u)}`);
        if (api[String(L4_ID.saveB)]?.inputs?.filename_prefix !== PREFIX_B) bad.push('保存图像 B 的前缀不对');
        check(/^L4_B_/, join(ROOT, 'figures-out', 'l4-hires', 'd040_00002_.png'));
        const b = check(/^L4_B_/); if (b.size.width !== 1536) bad.push(`L4_B 是 ${b.size.width}×${b.size.height}`);
        return bad;
      },
    });
  } },

  'l4-search-encode': { fresh: true, viewport: VP, async run(page) { return searchShotL4(page, 'l4-search-encode', 59, 'VAEEncode', /^VAE编码/, l4Pos('enc'), { around: [L4_ID.scale] }); } },
  /** 第 60 步：VAE编码 放到 缩放图像（像素） 下面：左边 像素、vae 两个圆点，右边一个 Latent 圆点 */
  'l4-encode-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 60, 'VAEEncode', l4Pos('enc'), { around: [L4_ID.scale] });
    const r = await rects(page, `({ n: ${N(a.id)}, px: ${S(`${a.id}-in-0`)}, vae: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)}, scale: ${N(L4_ID.scale)} })`);
    return shot(page, l4Crop(union(r.n, r.scale), { pad: 60, minW: 900, minH: 600 }, VP), 'l4-encode-placed', [dotPin(r.px, '①', C.blue, 'left'), pinNear(r.vae, 16, '②', C.pink, 'left'), dotPin(r.out, '③', C.pink)]);
  } },
  /** 第 61 / 62 步：缩放图像（像素） 右边的 图像 再拖一条到 VAE编码 的 像素（输出接着 保存图像 和 VAE编码 两处）；Anima T2T 的 VAE 再拖一条到 VAE编码 的 vae */
  'l4-link-scale-encode': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-scale-encode', 61, `${L4_ID.scale}-out-0`, `${L4_ID.enc}-in-0`, { extraIds: [L4_ID.saveA], outLinks: 2 })).png; } },
  'l4-link-vae-encode': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-vae-encode', 62, `${L4_SG_ID}-out-5`, `${L4_ID.enc}-in-1`, { extraIds: [L4_ID.decB], outLinks: 2 })).png; } },
  /** 第 63 步：K采样器 放到 VAE编码 右边：默认值和刚才一样（种子 0、步数 20、cfg 8.0、降噪 1.00） */
  'l4-ksampler-c-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 63, 'KSampler', l4Pos('ksC'), { around: [L4_ID.enc] });
    if (a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 K采样器 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, enc: ${N(L4_ID.enc)}, text: document.querySelector('[data-node-id="${a.id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  K采样器（${a.id}）：${a.fin.widgets.join(' | ')}`);
    return shot(page, l4Crop(union(r.n, r.enc), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-ksampler-c-placed', []);
  } },
  /** 第 64 步：VAE编码 右边的 Latent 连到 K采样器 左边的 Latent图像 */
  'l4-link-encode-ksampler-c': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-encode-ksampler-c', 64, `${L4_ID.enc}-out-0`, `${L4_ID.ksC}-in-3`)).png; } },
  /** 第 65 步：Anima T2T 的 model、positive、negative 各拖一条到 K采样器 的 模型、正面条件、负面条件（真实拖动三次）：三条线并排过来，左边四个圆点都接着线 */
  'l4-links-ksampler-c': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l4Stage(64), 'L4');
    const scale = await spanScale(page, [L4_SG_ID, L4_ID.ksC], VP);
    await centerOn(page, [L4_SG_ID, L4_ID.ksC], { scale, vw: VP, shift: [0, 40] });
    await blurWidget(page);
    for (const [o, i] of [[2, 0], [3, 1], [4, 2]]) await dragLinkAt(page, `${L4_SG_ID}-out-${o}`, `${L4_ID.ksC}-in-${i}`, { outLinks: 2 });
    const r = await rects(page, `{ a: ${N(L4_SG_ID)}, b: ${N(L4_ID.ksC)}, out2: ${S(`${L4_SG_ID}-out-2`)}, out3: ${S(`${L4_SG_ID}-out-3`)}, out4: ${S(`${L4_SG_ID}-out-4`)}, in0: ${S(`${L4_ID.ksC}-in-0`)}, in1: ${S(`${L4_ID.ksC}-in-1`)}, in2: ${S(`${L4_ID.ksC}-in-2`)} }`);
    const linked = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L4_ID.ksC}').inputs.slice(0, 4).map((i) => i.link != null).join()`);
    if (linked !== 'true,true,true,true') throw new Error(`K采样器 C 左边四个圆点没有都接着线：${linked}`);
    await page.parkMouse(VP[0] / 2, VP[1] - 60); await page.call('nextFrame');
    // 三个源圆点只隔 16 px，编号放不下三个：只在 positive 那一行各标一个（① 来源、② 去处），另外两条线同色并排
    return shot(page, l4Crop(union(r.a, r.b), { pad: 80, minW: 1000, minH: 600 }, VP), 'l4-links-ksampler-c', [dotPin(r.out3, '①', C.pink), dotPin(r.in1, '②', C.pink, 'left')]);
  } },
  /** 第 66 步：和路线 B 那个一样填参数：六栏 42、30、4.0、euler、simple、0.4，种子框右边是铅笔图标 */
  'l4-ksampler-c-params': { fresh: true, viewport: VP, async run(page) { return ksamplerParamsShot(page, 'l4-ksampler-c-params', 66, L4_ID.ksC, [L4_ID.enc]); } },
  /** 第 67 步：VAE解码 放到 K采样器 右边，两条线接上（K采样器 的 Latent → Latent，Anima T2T 的 VAE → vae） */
  'l4-decode-c-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 67, 'VAEDecode', l4Pos('decC'), { around: [L4_ID.ksC] });
    const scale = await spanScale(page, [L4_SG_ID, L4_ID.ksC, a.id, L4_ID.decB], VP);
    await centerOn(page, [L4_SG_ID, L4_ID.ksC, a.id, L4_ID.decB], { scale, vw: VP, shift: [0, 40] }); await blurWidget(page);
    await dragLinkAt(page, `${L4_ID.ksC}-out-0`, `${a.id}-in-0`);
    await dragLinkAt(page, `${L4_SG_ID}-out-5`, `${a.id}-in-1`, { outLinks: 3 });
    const r = await rects(page, `({ n: ${N(a.id)}, lat: ${S(`${a.id}-in-0`)}, vae: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  VAE解码（${a.id}）：Latent ← K采样器 C，vae ← Anima T2T（VAE 接着 3 条）`);
    return shot(page, l4Crop(union(r.n), { pad: 80, minW: 1000, minH: 500 }, VP), 'l4-decode-c-placed', [dotPin(r.lat, '①', C.pink, 'left'), pinNear(r.vae, 16, '②', C.pink, 'left'), dotPin(r.out, '③', C.blue)]);
  } },
  /** 第 68 步：保存图像 放到 VAE解码 右边，图片 接上 VAE解码 的 图像，文件名前缀 已改成 Anima/L4_C（框出） */
  'l4-save-c-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 68, 'SaveImage', l4Pos('saveC'), { around: [L4_ID.decC, L4_ID.ksC] });
    await centerOn(page, [L4_ID.decC, a.id, L4_ID.ksC], { scale: 1, vw: VP, shift: [0, 0] }); await blurWidget(page);
    await dragLinkAt(page, `${L4_ID.decC}-out-0`, `${a.id}-in-0`);
    await typeWidget(page, a.id, 'filename_prefix', PREFIX_C);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')}, dec: ${N(L4_ID.decC)}, ks: ${N(L4_ID.ksC)} })`);
    console.log(`\n  保存图像（${a.id}）：前缀 ${PREFIX_C}，图片 已接 VAE解码 C`);
    return shot(page, l4Crop(union(r.n, r.dec, { x: r.ks.x + r.ks.w - 60, y: r.ks.y, w: 60, h: r.ks.h }), { pad: 70, minW: 1000, minH: 500 }, VP), 'l4-save-c-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.green)]);
  } },
  /** 第 68 步的整幅：路线 C 搭完（缩放图像（像素） 下面一排，在路线 A 和路线 B 之间） */
  'l4-canvas-route-c': { fresh: true, viewport: VP_WIDE, async run(page) {
    const r = await l4Canvas(page, 68, l4CanvasRects([...ROUTE_A, ...ROUTE_B, ...ROUTE_C]));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}`);
    await page.parkMouse(VP_WIDE[0] - 100, VP_WIDE[1] - 60); await page.call('nextFrame');
    const box = union(...r.neu.slice(8));
    return shot(page, r.clip, 'l4-canvas-route-c', [{ kind: 'box', x: box.x - 10, y: box.y - 10, w: box.w + 20, h: box.h + 20, color: C.green }]);
  } },
  /** 第 69–70 步：点「运行」（真实出图，不清缓存：路线 C 的 K采样器 蓝框 + 进度条，Anima T2T 和 缩放图像（像素） 上没有进度条，约 80 秒）；产物和 figures.py 重出的 l4b-route-c 逐字节比；
   *  跑完三个 保存图像 都带着预览（缓存命中的 A / B 也列在 history 里），另截 l4-three-results（三个并排） */
  'l4-running-c': { fresh: true, viewport: VP, async run(page) {
    return l4RunShot(page, 'l4-running-c', 68, {
      progressNode: L4_ID.ksC, minProgress: 0.4, free: false, extraIds: [...ROUTE_C, L4_ID.saveA, L4_ID.saveB], tag: 'l4-route-c',
      expect: (api, extra, check) => {
        const bad = []; const k = api[String(L4_ID.ksC)]?.inputs || {};
        if (k.seed !== 42 || k.steps !== 30 || k.cfg !== 4 || k.denoise !== 0.4) bad.push(`K采样器 C ${JSON.stringify(k)}`);
        for (const [inp, from] of [['latent_image', String(L4_ID.enc)], ['model', `${L4_SG_ID}:${IN_SWITCH}`], ['positive', `${L4_SG_ID}:${IN_POS}`], ['negative', `${L4_SG_ID}:${IN_NEG}`]]) if (String(k[inp]?.[0]) !== from) bad.push(`K采样器 C 的 ${inp} 来自 ${JSON.stringify(k[inp])}，不是 ${from}`);
        const e = api[String(L4_ID.enc)]?.inputs || {}; if (String(e.pixels?.[0]) !== String(L4_ID.scale) || String(e.vae?.[0]) !== `${L4_SG_ID}:${IN_VAE}`) bad.push(`VAE编码 ${JSON.stringify(e)}`);
        if (api[String(L4_ID.saveC)]?.inputs?.filename_prefix !== PREFIX_C) bad.push('保存图像 C 的前缀不对');
        check(/^L4_C_/, join(ROOT, 'figures-out', 'l4b', 'l4b-route-c_00001_.png'));
        const c = check(/^L4_C_/); if (c.size.width !== 1536) bad.push(`L4_C 是 ${c.size.width}×${c.size.height}`);
        return bad;
      },
      after: async ({ page, outs }) => {
        // 第 71 步的 l4-three-results：三个 保存图像 并排，各带一张 1536 × 1536 的预览
        await page.call('clearAnnotate'); await page.call('cleanUi'); await page.call('deselect'); await page.call('nextFrame');
        const parts = [];
        for (const id of [L4_ID.saveA, L4_ID.saveB, L4_ID.saveC]) {
          await centerOn(page, [id], { scale: 0.6, vw: VP, shift: [0, 0] }); await blurWidget(page); await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
          // 视口外的 Vue 节点不渲染，摆进来之后预览要再等一两帧
          let r = null;
          for (let i = 0; i < 10; i++) { await sleep(500); r = await rects(page, `({ n: ${N(id)}, img: P.domRect('[data-node-id="${id}"] img') })`); if (r.img?.w) break; await page.call('nextFrame'); }
          if (!r.img?.w) throw new Error(`跑完之后 保存图像 ${id} 上没有预览`);
          parts.push(await page.capture({ x: Math.round(r.n.x - 16), y: Math.round(r.n.y - 16), width: Math.round(r.n.w + 32), height: Math.round(r.n.h + 32) }));
        }
        return { 'l4-three-results': await stitchH(parts, 24) };
      },
    });
  } },
  /** 第 71 步：输出目录 Anima 文件夹的文件列表（按真出图那三张的大小生成，不是文件管理器截图） */
  'l4-output-folder': { viewport: [1400, 900], async run(page) {
    const code = 'font-family:Consolas,monospace;color:#ffd479;';
    // 按真出图那三张（figures-out/l4-front/ 里前端出的原件）的修改时间和大小生成；没拍过真出图就报，不编数字
    const files = ['L4_A_00001_.png', 'L4_B_00001_.png', 'L4_C_00001_.png'].map((name, i) => {
      const p = join(L4_FRONT_DIR, ['l4-route-a', 'l4-route-b', 'l4-route-c'][i], name);
      if (!existsSync(p)) throw new Error(`${p.replace(ROOT + '/', '')} 不在：先按顺序拍 l4-running-a / b / c`);
      const st = statSync(p);
      return { name, mtimeMs: st.mtimeMs, size: st.size };
    });
    console.log(`\n  文件列表：${files.map((f) => `${f.name} ${f.size}`).join('，')}`);
    return compose(page, listingHtml({ title: '输出目录下的 Anima 文件夹', intro: `三个 保存图像 的文件名前缀写的是 <code style="${code}">Anima/L4_A</code>、<code style="${code}">Anima/L4_B</code>、<code style="${code}">Anima/L4_C</code>：图都存进了输出目录的 Anima 文件夹，文件名以各自的前缀开头。用系统的图片查看器打开这三个文件，放大到实际像素看。`, crumbs: ['输出目录', 'Anima'], files }), 1560);
  } },
  /** 第 72 步：实验记录本「生成扫描」之后表里多了三行（其它变量 一列不同） */
  'l4-lab-log-routes': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL4(page, 72);
    return captureLab(page, 'l4-lab-log-routes');
  } },

  /** 第 73 / 74 / 75 步：在路线 B 的 K采样器 下面加 浮点数（搜索框回车、挪到正下方点一下），值 填 0.3 / 0.4 / 0.5（真实输入） */
  'l4-float-03': { fresh: true, viewport: VP, async run(page) { return floatValueShot(page, 'l4-float-03', 73, 'f03', '0.3', []); } },
  'l4-float-04': { fresh: true, viewport: VP, async run(page) { return floatValueShot(page, 'l4-float-04', 74, 'f04', '0.4', [L4_ID.f03]); } },
  'l4-float-05': { fresh: true, viewport: VP, async run(page) { return floatValueShot(page, 'l4-float-05', 75, 'f05', '0.5', [L4_ID.f03, L4_ID.f04]); } },
  /** 第 76 步：加一个 创建列表 放到中间那个 浮点数 右边：左边两个空的圆点 input0、input1，右边一个圆点写着「列表」 */
  'l4-list-added': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 76, 'CreateList', l4Pos('list'), { around: [L4_ID.f04, L4_ID.f03, L4_ID.f05] });
    if (a.fin.inputs.length !== 2 || a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 创建列表 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, in0: ${S(`${a.id}-in-0`)}, in1: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)}, f3: ${N(L4_ID.f03)}, f4: ${N(L4_ID.f04)}, f5: ${N(L4_ID.f05)} })`);
    const col = (await page.call('slotColor', `${a.id}-out-0`)) || C.blue;
    return shot(page, l4Crop(union(r.n, r.f3, r.f4, r.f5), { pad: 70, minW: 1000, minH: 500 }, VP), 'l4-list-added', [pinNear(r.in0, -14, '①', col, 'left'), pinNear(r.in1, 14, '②', col, 'left'), dotPin(r.out, '③', col)]);
  } },
  /** 第 77 / 78 / 79 步：0.3 / 0.4 / 0.5 右边的圆点连到 创建列表 的 input0 / input1 / input2（真实拖动；接满一个多一个）：三个 浮点数 和 创建列表 一起入镜 */
  'l4-link-03-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l4-link-03-list', 77, L4_ID.f03, 0, 2); } },
  'l4-link-04-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l4-link-04-list', 78, L4_ID.f04, 1, 3); } },
  'l4-link-05-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL4(page, 'l4-link-05-list', 79, L4_ID.f05, 2, 4); } },
  /** 第 80 步：创建列表 右边的「列表」圆点拖到 K采样器（路线 B）的 降噪 那一栏上（真实拖动）：数字框变成输入圆点，一条线从 创建列表 过来 */
  'l4-link-list-denoise': { fresh: true, viewport: VP, async run(page) {
    await l4Focus(page, 79, [L4_ID.list, L4_ID.ksB, L4_ID.latup], `({ n: ${N(L4_ID.ksB)} })`, { pad: 80, minH: 600, shift: [0, 60] });
    const before = await page.evaluate(`String(window.__shot.widget(${L4_ID.ksB}, 'denoise'))`);
    const a = await dragToWidget(page, `${L4_ID.list}-out-0`, L4_ID.ksB, 'denoise');
    await page.parkMouse(VP[0] - 150, VP[1] - 80); await page.call('nextFrame');
    console.log(`\n  「降噪」变成输入口：${a.key}（原来是 ${before}）`);
    if (a.combo || a.value !== null || a.key !== `${L4_ID.ksB}-in-9`) throw new Error(`松手后「降噪」还能编辑 / 槽位不对：${JSON.stringify(a)}`);
    const r = await rects(page, `({ list: ${N(L4_ID.list)}, ks: ${N(L4_ID.ksB)}, out: ${S(`${L4_ID.list}-out-0`)}, inn: ${S(a.key)} })`);
    const col = (await page.call('slotColor', `${L4_ID.list}-out-0`)) || C.blue;
    return shot(page, l4Crop(union(r.list, r.ks), { pad: 80, minW: 900, minH: 600 }, VP), 'l4-link-list-denoise', [dotPin(r.out, '①', col), dotPin(r.inn, '②', col, 'left')]);
  } },
  /** 第 81 步：把路线 B 的 保存图像 的前缀改成 Anima/L4_denoise */
  'l4-prefix-denoise': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-prefix-denoise', 81, L4_ID.saveB, 'filename_prefix', PREFIX_DENOISE, { extraIds: [L4_ID.decB] }); } },
  'l4-grid-added': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 82, 'ImageGrid', l4Pos('grid'), { around: [L4_ID.decB, L4_ID.ksB] });
    if (a.fin.value.columns !== 4 || a.fin.showAdvanced) throw new Error(`刚加的 图像表格 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, cols: ${W(a.id, 'columns')}, btn: P.domRect('[data-node-id="${a.id}"] [data-testid=advanced-inputs-button]'), beta: /BETA/.test(document.querySelector('[data-node-id="${a.id}"]')?.innerText || ''), dec: ${N(L4_ID.decB)} })`);
    if (!r.beta || !r.btn?.w) throw new Error(`图像表格 上没有 BETA 角标 / 「显示高级输入」按钮：${JSON.stringify({ beta: r.beta, btn: r.btn })}`);
    return shot(page, l4Crop(union(r.n, r.dec), { pad: 70, minW: 900, minH: 600 }, VP), 'l4-grid-added', [...rowPin(r.cols, '①', C.green), abovePin(r.btn, '②', C.amber)]);
  } },
  /** 第 83 步：点 图像表格 的「显示高级输入」：多出三栏 单元格宽度 256、单元格高度 256、间距 4 */
  'l4-grid-advanced': { fresh: true, viewport: VP, async run(page) { return (await clickAdvancedShot(page, L4_ID.grid, 'cell_width', 'l4-grid-advanced', [L4_ID.decB])).png; } },
  /** 第 84 步：列数 改成 3，单元格宽度 / 单元格高度 改成 512（真实输入） */
  'l4-grid-params': { fresh: true, viewport: VP, async run(page) {
    await l4Focus(page, 84, [L4_ID.grid, L4_ID.decB], `({ n: ${N(L4_ID.grid)} })`, { pad: 80, minH: 600 });
    for (const [name, v] of [['columns', '3'], ['cell_width', '512'], ['cell_height', '512']]) await typeWidget(page, L4_ID.grid, name, v);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(L4_ID.grid)}, cols: ${W(L4_ID.grid, 'columns')}, cw: ${W(L4_ID.grid, 'cell_width')}, ch: ${W(L4_ID.grid, 'cell_height')}, pad: ${W(L4_ID.grid, 'padding')} })`);
    return shot(page, l4Crop(r.n, { pad: 80, minW: 900, minH: 600 }, VP), 'l4-grid-params', [...rowPin(r.cols, '①', C.green), ...rowPin(r.cw, '②', C.green), ...rowPin(r.ch, '③', C.green), ...rowPin(r.pad, '④', C.amber)]);
  } },
  /** 第 85 步：VAE解码（B）右边的 图像 再拖一条到 图像表格 左边的 图像（VAE解码 的输出同时接着 保存图像 和 图像表格） */
  'l4-link-decode-grid': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-decode-grid', 85, `${L4_ID.decB}-out-0`, `${L4_ID.grid}-in-0`, { extraIds: [L4_ID.saveB], outLinks: 2 })).png; } },
  /** 第 86 步：保存图像 放到 图像表格 右边：左边「图片」圆点空着 */
  'l4-save-grid-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4(page, 86, 'SaveImage', l4Pos('saveGrid'), { around: [L4_ID.grid] });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')}, grid: ${N(L4_ID.grid)} })`);
    return shot(page, l4Crop(union(r.n, r.grid), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-grid-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 87 步：图像表格 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-grid-save': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4(page, 'l4-link-grid-save', 87, `${L4_ID.grid}-out-0`, `${L4_ID.saveGrid}-in-0`)).png; } },
  /** 第 88 步：把这个 保存图像 的前缀改成 Anima/L4_denoise_grid */
  'l4-prefix-grid': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-prefix-grid', 88, L4_ID.saveGrid, 'filename_prefix', PREFIX_GRID, { extraIds: [L4_ID.grid] }); } },
  /** 第 88 步的整幅：扫描搭完（K采样器 B 下面三个 浮点数 和 创建列表，一条线回到 降噪；VAE解码 下面 图像表格 和它的 保存图像） */
  'l4-canvas-sweep': { fresh: true, viewport: VP_WIDE, async run(page) {
    const r = await l4Canvas(page, 88, l4CanvasRects([...ROUTE_A, ...ROUTE_B, ...ROUTE_C, L4_ID.f03, L4_ID.f04, L4_ID.f05, L4_ID.list, L4_ID.grid, L4_ID.saveGrid]), { maxScale: 0.75 });
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}`);
    await page.parkMouse(VP_WIDE[0] - 100, VP_WIDE[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l4-canvas-sweep', []);
  } },
  /** 第 89 步：点「运行」（真实出图，不清缓存，三张一批约四分钟）：× 红、「1 个活动任务」、队列浮层「全部: N% 当前节点: K采样器 M%」、路线 B 的 K采样器 蓝框和进度条；
   *  三张单图和 figures-out/l4-hires/d030 / d040 / d050_00002_ 逐字节比，拼图 1544 × 512 另存 figures-out/l4-denoise-grid/ 进站 */
  'l4-running-sweep': { fresh: true, viewport: VP, async run(page) {
    return l4RunShot(page, 'l4-running-sweep', 88, {
      progressNode: L4_ID.ksB, minProgress: 0.5, free: false, keepQueue: true, extraIds: [L4_ID.latup, L4_ID.decB, L4_ID.saveB, L4_ID.list, L4_ID.grid, L4_ID.saveGrid], tag: 'l4-denoise', shift: [0, 80],
      expect: (api, extra, check) => {
        const bad = []; const k = api[String(L4_ID.ksB)]?.inputs || {};
        const d = k.denoise; if (!Array.isArray(d) || String(d[0]) !== String(L4_ID.list) || d[1] !== 0) bad.push(`K采样器 B 的降噪 来自 ${JSON.stringify(d)}，不是 创建列表`);
        const vals = [0, 1, 2].map((i) => api[String(L4_ID.list)]?.inputs?.[`inputs.input${i}`]?.[0]);
        if (vals.map(String).join() !== [L4_ID.f03, L4_ID.f04, L4_ID.f05].join()) bad.push(`创建列表 的三项来自 ${JSON.stringify(vals)}`);
        if (['0.3', '0.4', '0.5'].some((v, i) => Number(api[String(vals[i])]?.inputs?.value) !== Number(v))) bad.push('三个 浮点数 的值不对');
        const g = api[String(L4_ID.grid)]?.inputs || {}; if (g.columns !== 3 || g.cell_width !== 512 || g.cell_height !== 512 || String(g.images?.[0]) !== String(L4_ID.decB)) bad.push(`图像表格 ${JSON.stringify(g)}`);
        if (api[String(L4_ID.saveB)]?.inputs?.filename_prefix !== PREFIX_DENOISE || api[String(L4_ID.saveGrid)]?.inputs?.filename_prefix !== PREFIX_GRID) bad.push('两个 保存图像 的前缀不对');
        for (const [re, ref] of [[/^L4_denoise_00001_/, 'd030_00002_.png'], [/^L4_denoise_00002_/, 'd040_00002_.png'], [/^L4_denoise_00003_/, 'd050_00002_.png']]) { const f = check(re, join(ROOT, 'figures-out', 'l4-hires', ref)); if (f.size.width !== 1536) bad.push(`${ref} 对应的那张是 ${f.size.width}×${f.size.height}`); }
        const grid = check(/^L4_denoise_grid_/); if (grid.size.width !== 1544 || grid.size.height !== 512) bad.push(`拼图是 ${grid.size.width}×${grid.size.height}`);
        if (Object.keys(extra).filter((n) => /^L4_denoise_\d+_\.png$/.test(n)).length !== 3) bad.push(`单图不是三张：${Object.keys(extra).join(', ')}`);
        return bad;
      },
      after: async ({ extra }) => {
        const grid = Object.entries(extra).find(([n]) => /^L4_denoise_grid_/.test(n));
        mkdirSync(join(ROOT, 'figures-out', 'l4-denoise-grid'), { recursive: true });
        writeFileSync(join(ROOT, 'figures-out', 'l4-denoise-grid', 'l4-denoise-grid_00001_.png'), grid[1].buf);
        const t = pngTexts(grid[1].buf);
        if (t.prompt) writeFileSync(join(ROOT, 'figures-out', 'l4-denoise-grid', 'l4-denoise-grid.api.json'), t.prompt);
        if (t.workflow) writeFileSync(join(ROOT, 'figures-out', 'l4-denoise-grid', 'l4-denoise-grid.workflow.json'), t.workflow);
        console.log(`\n  拼图已存 figures-out/l4-denoise-grid/（${grid[1].size.width}×${grid[1].size.height}）`);
        return {};
      },
    });
  } },
  /** 第 91 步：实验记录本再「生成扫描」三行（denoise 0.3 / 0.4 / 0.5） */
  'l4-lab-log-denoise': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL4(page, 91);
    return captureLab(page, 'l4-lab-log-denoise');
  } },
  /** 第 92 步：按住 降噪 的输入圆点拖到空白处松手 → 搜索框 → Esc（真实拖动 + 真按键）：线没了，降噪 的数字框回来了，显示 0.40 */
  'l4-unplug-denoise': { fresh: true, viewport: VP, async run(page) { return unplugL4(page, 'l4-unplug-denoise', 92, L4_ID.ksB, 9, 'denoise', { expect: '0.40' }); } },
  /** 第 93 步：点 降噪 的数字框、Ctrl+A、输 0.4、回车（和原来一样）：显示 0.40 */
  'l4-denoise-restored': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-denoise-restored', 93, L4_ID.ksB, 'denoise', '0.4', { minH: 600 }); } },
  /** 第 94 步：把 保存图像 的前缀改回 Anima/L4_B */
  'l4-prefix-b-again': { fresh: true, viewport: VP, async run(page) { return typeWidgetShot(page, 'l4-prefix-b-again', 94, L4_ID.saveB, 'filename_prefix', PREFIX_B, { extraIds: [L4_ID.decB] }); } },
  /** 第 95 / 96 步：点一下 图像表格 的标题栏、按 Delete；再删它右边的 保存图像（真实按键） */
  'l4-delete-grid': { fresh: true, viewport: VP, async run(page) { return deleteNodeL4(page, 'l4-delete-grid', 95, L4_ID.grid, { around: [L4_ID.decB, L4_ID.saveGrid], extra: `inn: ${S(`${L4_ID.saveGrid}-in-0`)}`, pins: (r) => [dotPin(r.inn, '①', C.blue, 'left')] }); } },
  'l4-delete-save-grid': { fresh: true, viewport: VP, async run(page) { return deleteNodeL4(page, 'l4-delete-save-grid', 96, L4_ID.saveGrid, { around: [L4_ID.decB, L4_ID.saveB, L4_ID.ksB, L4_ID.f03] }); } },
  /** 第 97 步：点「+ 今日基线」，照着改：模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写放大那一句 */
  'l4-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL4(page, 97);
    return captureLab(page, 'l4-baseline');
  } },
  // ======================= 03-05 的步骤图（l4-*，2026-12-05；各步的工作流状态在 l4l-stage.mjs；辅助函数在下面「03-05 步骤图的辅助函数」）=======================
  /** 第 1 步：点侧栏「工作流」，再点列表里的 L4（真实路径）：03-04 存下时的视图 61.6%，「工作流」面板和右侧面板都开着；L4 那一行框出 */
  'l4-canvas-opened': { fresh: true, viewport: VP, before: installL4L, after: removeL4L, async run(page) {
    const r = await openL4PanelL4L(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}；视图 ${r.ds.scale.toFixed(3)} offset ${r.ds.offset.map((v) => v.toFixed(1)).join(', ')}；Anima T2T x ${r.sg.x.toFixed(0)}–${(r.sg.x + r.sg.w).toFixed(0)} y ${r.sg.y.toFixed(0)}–${(r.sg.y + r.sg.h).toFixed(0)}；路线 B 的 K采样器 x ${r.ks.x.toFixed(0)}–${(r.ks.x + r.ks.w).toFixed(0)} y ${r.ks.y.toFixed(0)}；Anima/L4_B 的 保存图像 x ${r.saveB.x.toFixed(0)}–${(r.saveB.x + r.saveB.w).toFixed(0)}（右侧面板 ${r.rightPanelBtn?.x?.toFixed(0)}）；加载放大模型 y ${r.upmodel.y.toFixed(0)}`);
    if (Math.abs(r.ds.scale - L4_VIEW.scale) > 0.01) throw new Error(`打开 L4 时的缩放是 ${r.ds.scale.toFixed(3)}，不是存下时的 ${L4_VIEW.scale.toFixed(3)}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 'l4-canvas-opened', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
    ]);
  } },
  /** 第 2 步：在 L4 的标签页上点右键「另存为」、输 L4_2048 回车（真实的另存为，写 workflows/L4_2048.json，after 钩子删）：多出叫 L4_2048 的标签页（框出），L4 的还在；面板里两行都在 */
  'l4-tab-l4-2048': { fresh: true, viewport: VP, before: installL4L, after: removeL4L, async run(page) {
    const r = await l4lSavedAs(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL4s.y + r.rowL4s.h + 40) }, 'l4-tab-l4-2048', [
      { kind: 'box', x: r.l4s.x - 4, y: -1, w: r.l4s.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL4.x + 2, y: r.rowL4.y + 2, w: r.rowL4.w - 4, h: r.rowL4.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL4s.x + 2, y: r.rowL4s.y + 2, w: r.rowL4s.w - 4, h: r.rowL4s.h - 4, color: C.green },
    ]);
  } },
  /** 第 3 步：看一眼路线 B 的 K采样器（真实路径第 1–2 步之后）：种子框右边是铅笔图标（框出），六栏 42、30、4.0、euler、simple、0.40 */
  'l4-ksampler-b-checked': { fresh: true, viewport: VP, before: installL4L, after: removeL4L, async run(page) {
    await l4lSteps1to4(page, 2);
    await centerOn(page, [LATUP_B, KS_B], { scale: 1, vw: VP, shift: [0, 0] });
    await blurWidget(page);
    const r = await rects(page, `({ n: ${N(KS_B)}, latup: ${N(LATUP_B)}, btn: ${valCtrl(KS_B)}, mode: P.widget(${KS_B}, 'control_after_generate'), values: [P.widget(${KS_B}, 'seed'), P.widget(${KS_B}, 'steps'), P.widget(${KS_B}, 'cfg'), P.widget(${KS_B}, 'sampler_name'), P.widget(${KS_B}, 'scheduler'), P.widget(${KS_B}, 'denoise')], shown: ['seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'denoise'].map((w) => document.querySelector('[data-node-id="${KS_B}"] [data-widget-name="' + w + '"] input')?.value ?? P.widget(${KS_B}, w)), text: (P.nodeEl(${KS_B})?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (r.mode !== 'fixed' || JSON.stringify(r.values) !== JSON.stringify([42, 30, 4, 'euler', 'simple', 0.4])) throw new Error(`路线 B 的 K采样器 不是 42 / 30 / 4 / euler / simple / 0.4：${JSON.stringify(r)}`);
    console.log(`\n  K采样器 B：mode ${r.mode}，框里显示 ${r.shown.join(' | ')}；节点文字「${r.text.slice(0, 200)}」`);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('还有弹层：' + JSON.stringify(left));
    return shot(page, l4lCrop(union(r.n, { x: r.latup.x, y: r.latup.y, w: r.latup.w, h: r.latup.h }), { pad: 70, minW: 900, minH: 600 }, VP), 'l4-ksampler-b-checked', [{ kind: 'box', x: r.btn.x - 3, y: r.btn.y - 3, w: r.btn.w + 6, h: r.btn.h + 6, color: C.amber }]);
  } },
  /** 第 4 步：点「工作流」面板右上角的 ×（真实点击）：面板收起，画布从左边图标栏旁边开始，Anima T2T 整个露出来，右边六个圆点（框出） */
  'l4-canvas-panel-closed': { fresh: true, viewport: VP, before: installL4L, after: removeL4L, async run(page) {
    const { s4 } = await l4lSteps1to4(page, 4);
    const six = union(...s4.dots);
    console.log(`\n  收面板后：Anima T2T x ${s4.sg.x.toFixed(0)}–${(s4.sg.x + s4.sg.w).toFixed(0)}，六个圆点 x ${six.x.toFixed(0)} y ${six.y.toFixed(0)}–${(six.y + six.h).toFixed(0)}`);
    if (s4.sg.x < 56) throw new Error(`收面板后 Anima T2T 还在图标栏后面：x ${s4.sg.x.toFixed(0)}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-canvas-panel-closed', [{ kind: 'box', x: six.x - 8, y: six.y - 8, w: six.w + 16, h: six.h + 16, color: C.green }]);
  } },
  /** 第 5 步：在路线 B 的 K采样器 右边的空白处双击、输 LatentUpscale（真实输入）：第一条 缩放Latent（框出），第二条 缩放Latent（比例） */
  'l4-search-latent-size': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-latent-size', 5, 'LatentUpscale', /^缩放Latent/, l4lPos('latSize'), { around: [KS_B], rows: [[1, /缩放Latent（比例）/]] }); } },
  /** 第 6 步：缩放Latent 放到路线 B 的 K采样器 右边（搜索框回车、挪过去点一下）：① 左边 Latent 圆点，四栏 ② 缩放算法 nearest-exact、③ 宽度 512、④ 高度 512、⑤ 裁剪 disabled，⑥ 右边 Latent 圆点 */
  'l4-latent-size-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 6, 'LatentUpscale', l4lPos('latSize'), { around: [KS_B] });
    if (a.fin.value.upscale_method !== 'nearest-exact' || a.fin.value.width !== 512 || a.fin.value.height !== 512 || a.fin.value.crop !== 'disabled') throw new Error(`缩放Latent 刚加上的默认值不对：${JSON.stringify(a.fin.value)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, ks: ${N(KS_B)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, method: ${W(a.id, 'upscale_method')}, width: ${W(a.id, 'width')}, height: ${W(a.id, 'height')}, crop: ${W(a.id, 'crop')}, latup: ${N(LATUP_B)} })`);
    // 四栏挨得近（行距 30 px），编号叠在一起看不清：四栏一起框出，编号只给左右两个圆点
    const rows = union(r.method.row, r.width.row, r.height.row, r.crop.row);
    return shot(page, l4lCrop(union(r.n, r.ks), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-latent-size-placed', [dotPin(r.inn, '①', C.pink, 'left'), { kind: 'box', x: rows.x - 3, y: rows.y - 3, w: rows.w + 6, h: rows.h + 6, color: C.green }, dotPin(r.out, '②', C.pink)]);
  } },
  /** 第 7 步：路线 B 的 K采样器 右边的「Latent」圆点连到 缩放Latent 左边的「Latent」（真实拖动） */
  'l4-link-ksampler-latent-size': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-ksampler-latent-size', 7, `${KS_B}-out-0`, `${L4L_ID.latSize}-in-0`, { extraIds: [LATUP_B] })).png; } },
  /** 第 8 步：点 缩放Latent 的 缩放算法 下拉框，鼠标停在 bislerp 上（五项 nearest-exact、bilinear、area、bicubic、bislerp）；点它 */
  'l4-latent-size-method': { fresh: true, viewport: VP, async run(page) {
    await l4lFocus(page, 7, [L4L_ID.latSize, KS_B], `({ n: ${N(L4L_ID.latSize)} })`, { pad: 80 });
    return (await selectComboL4(page, L4L_ID.latSize, 'upscale_method', 'bislerp', { hoverShot: 'l4-latent-size-method' })).png;
  } },
  /** 第 9 / 10 步：点 宽度 / 高度、Ctrl+A、输 2048、回车（真实输入） */
  'l4-latent-size-width': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-latent-size-width', 9, L4L_ID.latSize, 'width', '2048', { extraIds: [KS_B] }); } },
  'l4-latent-size-height': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-latent-size-height', 10, L4L_ID.latSize, 'height', '2048', { extraIds: [KS_B] }); } },
  /** 第 11 步：在 缩放Latent 下面的空白处双击、输 LoraLoaderModelOnly：只有一条，LoRA加载器（仅模型）（框出） */
  'l4-search-lora': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-lora', 11, 'LoraLoaderModelOnly', /^LoRA加载器（仅模型）/, l4lPos('lora'), { around: [L4L_ID.latSize] }); } },
  /** 第 12 步：LoRA加载器（仅模型） 放到 缩放Latent 下面：① 左边 模型 圆点，② LoRA名称 Maya-A1_v1.safetensors（模型强度 1.00 和右边的 模型 圆点 不标） */
  'l4-lora-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 12, 'LoraLoaderModelOnly', l4lPos('lora'), { around: [L4L_ID.latSize] });
    if (a.fin.value.lora_name !== DEFAULT_LORA || a.fin.value.strength_model !== 1) throw new Error(`LoRA加载器 刚加上的默认值不对：${JSON.stringify(a.fin.value)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, latSize: ${N(L4L_ID.latSize)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, name: ${W(a.id, 'lora_name')}, str: ${W(a.id, 'strength_model')}, innColor: P.slotColor('${a.id}-in-0'), outColor: P.slotColor('${a.id}-out-0') })`);
    console.log(`\n  模型 圆点的颜色：${r.innColor} / ${r.outColor}`);
    const rows = union(r.name.row, r.str.row);
    return shot(page, l4lCrop(union(r.n, r.latSize), { pad: 70, minW: 900, minH: 600 }, VP), 'l4-lora-placed', [dotPin(r.inn, '①', C.pink, 'left'), { kind: 'box', x: rows.x - 3, y: rows.y - 3, w: rows.w + 6, h: rows.h + 6, color: C.green }, dotPin(r.out, '②', C.pink)]);
  } },
  /** 第 13 步：点 LoRA名称 下拉框，鼠标停在 anima-highres-aesthetic-boost.safetensors 上（框出）：四项 Maya-A1_v1、anima-greg-rutkowski-style、anima-highres-aesthetic-boost、anima-turbo-lora-v0.2；点它 */
  'l4-lora-name': { fresh: true, viewport: VP, async run(page) {
    await l4lFocus(page, 12, [L4L_ID.lora, L4L_ID.latSize], `({ n: ${N(L4L_ID.lora)} })`, { pad: 80 });
    const r = await selectComboL4(page, L4L_ID.lora, 'lora_name', HIRES_LORA, { hoverShot: 'l4-lora-name' });
    if (r.value !== HIRES_LORA) throw new Error(`LoRA名称 选完是 ${r.value}`);
    return r.png;
  } },
  /** 第 14 步：Anima T2T 右边第三个圆点 model 连到 LoRA加载器 左边的「模型」（真实拖动；model 圆点上原来去路线 B、C 的两条线还在） */
  'l4-link-model-lora': { fresh: true, viewport: VP, async run(page) {
    const { png } = await dragLinkL4L(page, 'l4-link-model-lora', 14, `${L4L_SG_ID}-out-2`, `${L4L_ID.lora}-in-0`, { extraIds: [L4L_ID.latSize], outLinks: 3 });
    return png;
  } },
  /** 第 15 步：在 缩放Latent 右边的空白处双击、输 KSampler：第一条 K采样器（框出） */
  'l4-search-ksampler-3': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-ksampler-3', 15, 'KSampler', /^K采样器/, l4lPos('ks3'), { around: [L4L_ID.latSize] }); } },
  /** 第 16 步：K采样器 放到 缩放Latent 右边：和路线 B 那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线 */
  'l4-ksampler-3-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 16, 'KSampler', l4lPos('ks3'), { around: [L4L_ID.latSize] });
    if (a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 K采样器 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, latSize: ${N(L4L_ID.latSize)}, lora: ${N(L4L_ID.lora)}, text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    console.log(`\n  K采样器（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${r.text.slice(0, 160)}」`);
    return shot(page, l4lCrop(union(r.n, r.latSize, r.lora), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-ksampler-3-placed', []);
  } },
  /** 第 17–20 步：缩放Latent 的 Latent → K采样器 的 Latent图像；LoRA加载器 的 模型 → 模型；Anima T2T 的 positive / negative → 正面条件 / 负面条件（真实拖动） */
  'l4-link-latent-size-ksampler': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-latent-size-ksampler', 17, `${L4L_ID.latSize}-out-0`, `${L4L_ID.ks3}-in-3`, { extraIds: [L4L_ID.lora] })).png; } },
  'l4-link-lora-ksampler': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-lora-ksampler', 18, `${L4L_ID.lora}-out-0`, `${L4L_ID.ks3}-in-0`, { extraIds: [L4L_ID.latSize] })).png; } },
  'l4-link-positive-3': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-positive-3', 19, `${L4L_SG_ID}-out-3`, `${L4L_ID.ks3}-in-1`, { extraIds: [L4L_ID.latSize, L4L_ID.lora], outLinks: 3 })).png; } },
  'l4-link-negative-3': { fresh: true, viewport: VP, async run(page) {
    const { png, r } = await dragLinkL4L(page, 'l4-link-negative-3', 20, `${L4L_SG_ID}-out-4`, `${L4L_ID.ks3}-in-2`, { extraIds: [L4L_ID.latSize, L4L_ID.lora], outLinks: 3 });
    const linked = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L4L_ID.ks3}').inputs.slice(0, 4).map((i) => i.link != null).join()`);
    if (linked !== 'true,true,true,true') throw new Error(`K采样器 左边四个圆点没有都接着线：${linked}`);
    console.log(`\n  K采样器 左边四个圆点都接着线：${linked}`);
    return png;
  } },
  /** 第 21 步：点种子框右边的按钮、点「固定值」、Esc；填 种子 42、步数 25、cfg 4、降噪 0.3（真实输入）：六栏 42、25、4.0、euler、simple、0.30，种子框右边是铅笔图标 */
  'l4-ksampler-3-params': { fresh: true, viewport: VP, async run(page) { return ksamplerParamsShotL4L(page, 'l4-ksampler-3-params', 21, L4L_ID.ks3, [L4L_ID.latSize]); } },
  /** 第 22 步：在 Anima/L4_B 的 保存图像 下面的空白处双击、输 VAEDecodeTiled：第一条 VAE解码（分块）（框出），第二条 VAE编码（分块） */
  'l4-search-decode-tiled': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-decode-tiled', 22, 'VAEDecodeTiled', /^VAE解码（分块）/, l4lPos('decTiled'), { around: [L4L_ID.ks3, SAVE_B], rows: [[1, /VAE编码（分块）/]] }); } },
  /** 第 23 步：VAE解码（分块） 放到 Anima/L4_B 的 保存图像 下面：① 左边 Latent 圆点，② vae 圆点，③ 右边 图像 圆点，④ 底部「显示高级输入」按钮 */
  'l4-decode-tiled-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 23, 'VAEDecodeTiled', l4lPos('decTiled'), { around: [L4L_ID.ks3, SAVE_B] });
    if (a.fin.showAdvanced || a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 VAE解码（分块） 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, ks: ${N(L4L_ID.ks3)}, saveB: ${N(SAVE_B)}, lat: ${S(`${a.id}-in-0`)}, vae: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)}, btn: P.domRect('[data-node-id="${a.id}"] [data-testid=advanced-inputs-button]'), text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (!r.btn?.w) throw new Error('VAE解码（分块） 底部没有「显示高级输入」按钮');
    console.log(`\n  VAE解码（分块）（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${r.text}」`);
    return shot(page, l4lCrop(union(r.n, r.ks, { x: r.saveB.x - 10, y: r.saveB.y - 10, w: r.saveB.w + 10, h: r.saveB.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-decode-tiled-placed', [dotPin(r.lat, '①', C.pink, 'left'), pinNear(r.vae, 16, '②', C.pink, 'left'), dotPin(r.out, '③', C.blue), abovePin(r.btn, '④', C.amber)]);
  } },
  /** 第 23 步后面那张（不走真实路径，这一课不点它）：VAE解码（分块） 点了「显示高级输入」之后的样子——多出四栏 分块尺寸 512、重叠 64、时间尺寸 64、时间重叠 8，按钮变成「隐藏高级输入」 */
  'l4-decode-tiled-advanced': { fresh: true, viewport: VP, async run(page) {
    const wf = l4lStage(23);
    wf.nodes.find((n) => n.id === L4L_ID.decTiled).showAdvanced = true;
    await stage(page, wf, 'L4_2048');
    await centerOn(page, [L4L_ID.ks3, L4L_ID.decTiled], { scale: 1, vw: VP, shift: [0, 0] });
    await blurWidget(page);
    const r = await rects(page, `({ n: ${N(L4L_ID.decTiled)}, ks: ${N(L4L_ID.ks3)}, tile: ${W(L4L_ID.decTiled, 'tile_size')}, ov: ${W(L4L_ID.decTiled, 'overlap')}, ts: ${W(L4L_ID.decTiled, 'temporal_size')}, to: ${W(L4L_ID.decTiled, 'temporal_overlap')}, btn: document.querySelector('[data-node-id="${L4L_ID.decTiled}"] [data-testid=advanced-inputs-button]')?.innerText.trim(), btnRect: P.domRect('[data-node-id="${L4L_ID.decTiled}"] [data-testid=advanced-inputs-button]'), values: ['tile_size', 'overlap', 'temporal_size', 'temporal_overlap'].map((w) => P.widget(${L4L_ID.decTiled}, w)), shown: ['tile_size', 'overlap', 'temporal_size', 'temporal_overlap'].map((w) => document.querySelector('[data-node-id="${L4L_ID.decTiled}"] [data-widget-name="' + w + '"] input')?.value) })`);
    if (r.btn !== '隐藏高级输入' || JSON.stringify(r.values) !== JSON.stringify([512, 64, 64, 8])) throw new Error(`VAE解码（分块） 的高级输入不对：${JSON.stringify(r)}`);
    console.log(`\n  VAE解码（分块） 高级输入：${r.shown.join(' | ')}；按钮「${r.btn}」`);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('还有弹层：' + JSON.stringify(left));
    return shot(page, l4lCrop(union(r.n, r.ks), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-decode-tiled-advanced', [abovePin(r.btnRect, '①', C.amber), ...rowPin(r.tile, '②', C.green), ...rowPin(r.ov, '③', C.green), ...rowPin(r.ts, '④', C.green), ...rowPin(r.to, '⑤', C.green)]);
  } },
  /** 第 24 / 25 步：K采样器 的 Latent 连到 VAE解码（分块） 的 Latent；Anima T2T 右边最下面的 VAE 连到 VAE解码（分块） 的 vae（VAE 圆点接着三条） */
  'l4-link-ksampler-decode-tiled': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-ksampler-decode-tiled', 24, `${L4L_ID.ks3}-out-0`, `${L4L_ID.decTiled}-in-0`)).png; } },
  'l4-link-vae-decode-tiled': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-vae-decode-tiled', 25, `${L4L_SG_ID}-out-5`, `${L4L_ID.decTiled}-in-1`, { extraIds: [L4L_ID.ks3], outLinks: 4 })).png; } },
  /** 第 26 步：在 VAE解码（分块） 下面的空白处双击、输 SaveImage：第一条 保存图像（框出） */
  'l4-search-save-2048': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-save-2048', 26, 'SaveImage', /^保存图像/, l4lPos('save2048'), { around: [L4L_ID.decTiled] }); } },
  /** 第 27 步：保存图像 放到 VAE解码（分块） 下面：① 左边「图片」输入圆点空着，② 文件名前缀 一栏还是默认值 */
  'l4-save-2048-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 27, 'SaveImage', l4lPos('save2048'), { around: [L4L_ID.decTiled] });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, dec: ${N(L4L_ID.decTiled)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')}, text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    console.log(`\n  保存图像（${a.id}）：前缀 ${JSON.stringify(a.fin.value.filename_prefix)}；节点文字「${r.text}」`);
    return shot(page, l4lCrop(union(r.n, r.dec), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-2048-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 28 步：VAE解码（分块） 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-decode-tiled-save': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-decode-tiled-save', 28, `${L4L_ID.decTiled}-out-0`, `${L4L_ID.save2048}-in-0`)).png; } },
  /** 第 29 步：把文件名前缀改成 Anima/L4_2048 */
  'l4-prefix-2048': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-2048', 29, L4L_ID.save2048, 'filename_prefix', PREFIX_2048, { extraIds: [L4L_ID.decTiled] }); } },
  /** 第 29 步的整幅：第二段接完（缩放Latent、LoRA加载器（仅模型） 在路线 B 的 K采样器 右边和下面，K采样器、VAE解码（分块）、保存图像 往右排；Anima T2T 的 model、positive、negative、VAE 四条线拉过来） */
  'l4-canvas-two-stage': { fresh: true, viewport: VP_L4L, async run(page) {
    const r = await l4lCanvas(page, 29, l4lCanvasRects(SECOND_STAGE));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}，${r.zoom?.text}`);
    await page.parkMouse(VP_L4L[0] - 100, VP_L4L[1] - 60); await page.call('nextFrame');
    // 不框：新节点的包围盒把右上角 Anima/L4_B 的 保存图像 和左下角 创建列表 的标题栏也围进去了，看着像它们也是第二段的
    return shot(page, r.clip, 'l4-canvas-two-stage', []);
  } },
  /** 第 30 步：点「运行」（真实出图，先清缓存：底图重出，Anima T2T 蓝框 + 顶上细进度条，约五分钟；队列浮层「全部: N%」留着）；
   *  产物 Anima/L4_2048_00001_ 和页尾 l4-two-stage 的原图 figures-out/l4b/l4b-two-stage_00001_.png 逐字节比（只比不换），L4_B 对 l4-hires/d040_00002_.png；另存 figures-out/l4-front/l4-two-stage/ */
  'l4-running-first': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-first', 29, {
      progressNode: `${L4L_SG_ID}:${IN_KS}`, minProgress: 0.15, free: true, keepQueue: true, extraIds: [KS_B, L4L_ID.ks3, L4L_ID.latSize, L4L_ID.decTiled, L4L_ID.save2048], tag: 'l4-two-stage', shift: [0, 60],
      expect: (api, extra, check) => {
        const bad = [];
        const u = api[String(L4L_ID.latSize)]?.inputs || {};
        if (u.upscale_method !== 'bislerp' || u.width !== 2048 || u.height !== 2048 || u.crop !== 'disabled' || apiSrc(api, L4L_ID.latSize, 'samples') !== String(KS_B)) bad.push(`缩放Latent ${JSON.stringify(u)}`);
        const l = api[String(L4L_ID.lora)]?.inputs || {};
        if (l.lora_name !== HIRES_LORA || l.strength_model !== 1 || apiSrc(api, L4L_ID.lora, 'model') !== `${L4L_SG_ID}:${IN_SWITCH}`) bad.push(`LoRA加载器 ${JSON.stringify(l)}`);
        const k = api[String(L4L_ID.ks3)]?.inputs || {};
        if (k.seed !== 42 || k.steps !== 25 || k.cfg !== 4 || k.denoise !== 0.3 || k.sampler_name !== 'euler' || k.scheduler !== 'simple') bad.push(`第二段的 K采样器 ${JSON.stringify(k)}`);
        for (const [inp, from] of [['latent_image', String(L4L_ID.latSize)], ['model', String(L4L_ID.lora)], ['positive', `${L4L_SG_ID}:${IN_POS}`], ['negative', `${L4L_SG_ID}:${IN_NEG}`]]) if (apiSrc(api, L4L_ID.ks3, inp) !== from) bad.push(`第二段的 K采样器 的 ${inp} 来自 ${JSON.stringify(k[inp])}，不是 ${from}`);
        const d = api[String(L4L_ID.decTiled)]?.inputs || {};
        if (d.tile_size !== 512 || d.overlap !== 64 || apiSrc(api, L4L_ID.decTiled, 'samples') !== String(L4L_ID.ks3) || apiSrc(api, L4L_ID.decTiled, 'vae') !== `${L4L_SG_ID}:${IN_VAE}`) bad.push(`VAE解码（分块） ${JSON.stringify(d)}`);
        if (api[String(L4L_ID.save2048)]?.inputs?.filename_prefix !== PREFIX_2048 || apiSrc(api, L4L_ID.save2048, 'images') !== String(L4L_ID.decTiled)) bad.push('保存图像 的前缀 / 图片 不对');
        check(/^L4_2048_\d+_/, L4L_REFS.twoStage);
        const a = check(/^L4_2048_\d+_/); if (a.size.width !== 2048 || a.size.height !== 2048) bad.push(`L4_2048 是 ${a.size.width}×${a.size.height}`);
        const b = check(/^L4_B_\d+_/, L4L_REFS.l4b); if (b.size.width !== 1536) bad.push(`L4_B 是 ${b.size.width}×${b.size.height}`);
        return bad;
      },
    });
  } },
  /** 第 32 步：点一下 LoRA加载器 的标题栏、按 Ctrl+B（真按键）：mode 4，节点暗了一半，标题右边多出英文角标 Bypassed（框出） */
  'l4-lora-bypassed': { fresh: true, viewport: VP, async run(page) { return bypassShotL4L(page, 'l4-lora-bypassed', 32, { expect: 4, badge: true }); } },
  /** 第 33 步：把 保存图像 的前缀改成 Anima/L4_nolora（LoRA加载器 还忽略着） */
  'l4-prefix-nolora': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-nolora', 33, L4L_ID.save2048, 'filename_prefix', PREFIX_NOLORA, { extraIds: [L4L_ID.decTiled] }); } },
  /** 第 34 步：点「运行」（真实出图，不清缓存：只重跑第二段，进度条只在第二段的 K采样器 顶上，Anima T2T 和路线 B、C 的 K采样器 上都没有，约两分钟）；
   *  产物 Anima/L4_nolora_00001_ 和挂着的那张（figures-out/l4-front/l4-two-stage/L4_2048_00001_.png）各缩到 512 并排 → l4-lora-2048（左不挂、右挂）；prompt 里 LoRA加载器 不在、第二段的 K采样器 的 model 直指 Anima T2T */
  'l4-running-nolora': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-nolora', 34, {
      progressNode: L4L_ID.ks3, minProgress: 0.3, free: false, extraIds: [L4L_ID.latSize, L4L_ID.lora, L4L_ID.decTiled, L4L_ID.save2048], tag: 'l4-lora-2048', shift: [0, 60],
      expect: (api, extra, check) => {
        const bad = [];
        if (api[String(L4L_ID.lora)]) bad.push('LoRA加载器 还在 prompt 里（忽略着不该在）');
        const k = api[String(L4L_ID.ks3)]?.inputs || {};
        if (k.seed !== 42 || k.steps !== 25 || k.denoise !== 0.3 || apiSrc(api, L4L_ID.ks3, 'model') !== `${L4L_SG_ID}:${IN_SWITCH}`) bad.push(`第二段的 K采样器 ${JSON.stringify(k)}`);
        if (api[String(L4L_ID.save2048)]?.inputs?.filename_prefix !== PREFIX_NOLORA) bad.push('保存图像 的前缀不是 Anima/L4_nolora');
        const n = check(/^L4_nolora_\d+_/); if (n.size.width !== 2048) bad.push(`L4_nolora 是 ${n.size.width}×${n.size.height}`);
        return bad;
      },
      after: async ({ extra, api, texts }) => {
        const nolora = Object.entries(extra).find(([n]) => /^L4_nolora_\d+_/.test(n));
        const withLora = join(L4L_FRONT_DIR, 'l4-two-stage', 'L4_2048_00001_.png');
        if (!existsSync(withLora)) throw new Error(`${withLora.replace(ROOT + '/', '')} 不在：先按顺序拍 l4-running-first`);
        const grid = await sideBySide(nolora[1].buf, readFileSync(withLora), { edge: 512 });
        const t = pngTexts(nolora[1].buf);
        saveResult('l4-lora-2048', grid, { prompt: t.prompt, workflow: t.workflow });
        console.log(`\n  l4-lora-2048：左 ${nolora[0]}（${pngSize(nolora[1].buf).width}×${pngSize(nolora[1].buf).height}），右 L4_2048_00001_（挂着 highres LoRA 的那张），各缩到 512 并排 ${pngSize(grid).width}×${pngSize(grid).height}`);
        return {};
      },
    });
  } },
  /** 第 36 步：再点一下 LoRA加载器 的标题栏、按 Ctrl+B（真按键）：mode 0，角标没了，节点不透明了；LoRA名称 还是 anima-highres-aesthetic-boost.safetensors */
  'l4-lora-restored': { fresh: true, viewport: VP, async run(page) { return bypassShotL4L(page, 'l4-lora-restored', 36, { expect: 0, badge: false }); } },
  /** 第 37 步：把前缀改回 Anima/L4_2048 */
  'l4-prefix-2048-again': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-2048-again', 37, L4L_ID.save2048, 'filename_prefix', PREFIX_2048, { extraIds: [L4L_ID.decTiled] }); } },
  /** 第 38 步：点「运行」（真实出图，不清缓存：LoRA 恢复后第二段的输入变了，进度条又只在第二段的 K采样器 顶上，两分钟左右）；
   *  产物多一张 Anima/L4_2048_00002_（和 _00001_ 逐字节相同），跑完 保存图像 的预览换回挂 LoRA 的那张 → l4-2048-again（第 39 步）；另存 figures-out/l4-front/l4-2048-again/ */
  'l4-running-lora-back': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-lora-back', 38, {
      progressNode: L4L_ID.ks3, minProgress: 0.3, free: false, extraIds: [L4L_ID.latSize, L4L_ID.lora, L4L_ID.decTiled, L4L_ID.save2048], tag: 'l4-2048-again', shift: [0, 60],
      expect: (api, extra, check) => {
        const bad = [];
        const l = api[String(L4L_ID.lora)]?.inputs || {};
        if (l.lora_name !== HIRES_LORA || apiSrc(api, L4L_ID.ks3, 'model') !== String(L4L_ID.lora)) bad.push(`LoRA加载器 ${JSON.stringify(l)} / 第二段的 K采样器 的 model 来源 ${JSON.stringify(api[String(L4L_ID.ks3)]?.inputs?.model)}`);
        if (api[String(L4L_ID.save2048)]?.inputs?.filename_prefix !== PREFIX_2048) bad.push('保存图像 的前缀不是 Anima/L4_2048');
        // 学习者那边第一次运行的 L4_2048_00001_ 还在，这张是 _00002_；截图流水线每个进程跑完删产物，编号从 _00001_ 重新数
        check(/^L4_2048_0000\d+_/);
        return bad;
      },
      after: async ({ page, extra, check }) => {
        // 第 39 步的 l4-2048-again：保存图像 带着预览（挂 LoRA 那张），近景
        await page.call('clearAnnotate'); await page.call('cleanUi'); await page.call('deselect');
        await centerOn(page, [L4L_ID.save2048], { scale: 1, vw: VP, shift: [-120, 0] }); await blurWidget(page); await page.parkMouse(VP[0] - 100, VP[1] - 60);
        let r = null;
        for (let i = 0; i < 10; i++) { await page.call('nextFrame'); await sleep(500); r = await rects(page, `({ n: ${N(L4L_ID.save2048)}, img: P.domRect('[data-node-id="${L4L_ID.save2048}"] img'), ks: ${N(L4L_ID.ks3)}, lora: ${N(L4L_ID.lora)} })`); if (r.img?.w) break; }
        if (!r.img?.w) throw new Error('跑完之后 保存图像 上没有预览');
        const clip = l4lCrop(union(r.n, r.ks, r.lora), { pad: 70, minW: 900, minH: 600 }, VP);
        const png = await shot(page, clip, 'l4-2048-again', [{ kind: 'box', x: r.img.x - 4, y: r.img.y - 4, w: r.img.w + 8, h: r.img.h + 8, color: C.green }]);
        const outs = Object.keys(extra).join(', ');
        console.log(`\n  l4-2048-again：保存图像 的预览 ${Math.round(r.img.w)}×${Math.round(r.img.h)}；这次产物 ${outs}`);
        return { 'l4-2048-again': png };
      },
    });
  } },
  /** 第 40 步：在第二段的 K采样器 下面、保存图像 左边的空白处双击、输 ImageSharpen：只有一条，锐化图像（框出） */
  'l4-search-sharpen': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-sharpen', 40, 'ImageSharpen', /^锐化图像/, l4lPos('sharpen'), { around: [L4L_ID.ks3, L4L_ID.save2048] }); } },
  /** 第 41 步：锐化图像 放到第二段的 K采样器 下面：① 左边「图像」输入圆点，② 右边「图像」输出圆点，③ 底部「显示高级输入」按钮，三个参数藏着 */
  'l4-sharpen-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 41, 'ImageSharpen', l4lPos('sharpen'), { around: [L4L_ID.ks3, L4L_ID.save2048] });
    if (a.fin.showAdvanced) throw new Error(`刚加的 锐化图像 不该点着「显示高级输入」：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, ks: ${N(L4L_ID.ks3)}, save: ${N(L4L_ID.save2048)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, btn: P.domRect('[data-node-id="${a.id}"] [data-testid=advanced-inputs-button]'), text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (!r.btn?.w) throw new Error('锐化图像 底部没有「显示高级输入」按钮');
    console.log(`\n  锐化图像（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${r.text}」`);
    return shot(page, l4lCrop(union(r.n, r.ks, { x: r.save.x - 10, y: r.save.y - 10, w: r.save.w + 10, h: r.save.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l4-sharpen-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue), abovePin(r.btn, '③', C.amber)]);
  } },
  /** 第 42 步：VAE解码（分块） 右边的 图像 连到 锐化图像 左边的 图像（VAE解码（分块） 的输出同时接着 保存图像 和 锐化图像） */
  'l4-link-decode-sharpen': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-decode-sharpen', 42, `${L4L_ID.decTiled}-out-0`, `${L4L_ID.sharpen}-in-0`, { extraIds: [L4L_ID.save2048], outLinks: 2 })).png; } },
  /** 第 43 步：把 锐化图像 右边的 图像 拖到 保存图像 左边接着线的 图片 圆点上松手（真实拖动，顶掉）：连线数不变、来源换成 锐化图像、原来从 VAE解码（分块） 直接来的那条线没了 */
  'l4-link-sharpen-save': { fresh: true, viewport: VP, async run(page) {
    const { png, replaced } = await replaceLinkL4L(page, 'l4-link-sharpen-save', 43, `${L4L_ID.sharpen}-out-0`, `${L4L_ID.save2048}-in-0`, { extraIds: [L4L_ID.decTiled, L4L_ID.ks3], oldFrom: L4L_ID.decTiled });
    if (replaced !== String(L4L_ID.decTiled)) throw new Error(`顶掉之前 保存图像 的图片 来自 ${replaced}，不是 VAE解码（分块）`);
    return png;
  } },
  /** 第 44 步：点 锐化图像 上的「显示高级输入」（真实点击）：多出三栏 锐化半径 1、Sigma 1.00、alpha 1.00，按钮变成「隐藏高级输入」 */
  'l4-sharpen-advanced': { fresh: true, viewport: VP, async run(page) { return (await clickAdvancedShotL4L(page, L4L_ID.sharpen, 'alpha', 'l4-sharpen-advanced', 44, [L4L_ID.ks3, L4L_ID.decTiled])).png; } },
  /** 第 45 步：把 alpha 改成 0.4（真实输入）：alpha 一栏显示 0.40，锐化半径 和 Sigma 不动 */
  'l4-sharpen-alpha': { fresh: true, viewport: VP, async run(page) {
    await l4lFocus(page, 45, [L4L_ID.sharpen, L4L_ID.ks3], `({ n: ${N(L4L_ID.sharpen)} })`, { pad: 80, minH: 600 });
    await typeWidget(page, L4L_ID.sharpen, 'alpha', '0.4');
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(L4L_ID.sharpen)}, ks: ${N(L4L_ID.ks3)}, rad: ${W(L4L_ID.sharpen, 'sharpen_radius')}, sig: ${W(L4L_ID.sharpen, 'sigma')}, alpha: ${W(L4L_ID.sharpen, 'alpha')}, shown: ['sharpen_radius', 'sigma', 'alpha'].map((w) => document.querySelector('[data-node-id="${L4L_ID.sharpen}"] [data-widget-name="' + w + '"] input')?.value), values: ['sharpen_radius', 'sigma', 'alpha'].map((w) => P.widget(${L4L_ID.sharpen}, w)) })`);
    if (JSON.stringify(r.values) !== JSON.stringify([1, 1, 0.4])) throw new Error(`锐化图像 三个参数是 ${JSON.stringify(r.values)}`);
    console.log(`\n  锐化图像：框里显示 ${r.shown.join(' | ')}；值 ${JSON.stringify(r.values)}`);
    return shot(page, l4lCrop(union(r.n, r.ks), { pad: 80, minW: 1000, minH: 600 }, VP), 'l4-sharpen-alpha', [...rowPin(r.alpha, '①', C.green)]);
  } },
  /** 第 46 步：把前缀改成 Anima/L4_sharpen */
  'l4-prefix-sharpen': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-sharpen', 46, L4L_ID.save2048, 'filename_prefix', PREFIX_SHARPEN, { extraIds: [L4L_ID.sharpen] }); } },
  /** 第 47 步：点「运行」（真实出图，不清缓存：第二段还在缓存里，只重跑解码以后，一两秒；× 红一下就变回灰，抓没抓到红的记在日志里）；
   *  产物 Anima/L4_sharpen_00001_ 和未锐化那张（figures-out/l4-front/l4-2048-again/L4_2048_00002_.png）各裁脸部（2048² 上的 (693, 400, 747, 747)，按 4/3 从 1536² 的 (520, 300, 560, 560) 换算）并排 → l4-sharpen；另存 figures-out/l4-front/l4-sharpen/ */
  'l4-running-sharpen': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-sharpen', 47, {
      progressNode: L4L_ID.decTiled, fast: true, free: false, extraIds: [L4L_ID.sharpen, L4L_ID.save2048], tag: 'l4-sharpen', shift: [0, 60],
      expect: (api, extra, check) => {
        const bad = [];
        const sh = api[String(L4L_ID.sharpen)]?.inputs || {};
        if (sh.sharpen_radius !== 1 || sh.sigma !== 1 || sh.alpha !== 0.4 || apiSrc(api, L4L_ID.sharpen, 'image') !== String(L4L_ID.decTiled)) bad.push(`锐化图像 ${JSON.stringify(sh)}`);
        if (apiSrc(api, L4L_ID.save2048, 'images') !== String(L4L_ID.sharpen) || api[String(L4L_ID.save2048)]?.inputs?.filename_prefix !== PREFIX_SHARPEN) bad.push('保存图像 的 图片 不是从 锐化图像 来 / 前缀不对');
        const s = check(/^L4_sharpen_\d+_/); if (s.size.width !== 2048) bad.push(`L4_sharpen 是 ${s.size.width}×${s.size.height}`);
        return bad;
      },
      after: async ({ extra }) => {
        const sharp = Object.entries(extra).find(([n]) => /^L4_sharpen_\d+_/.test(n));
        const againDir = join(L4L_FRONT_DIR, 'l4-2048-again');
        const plainName = readdirSync(againDir).find((n) => /^L4_2048_0000\d+_\.png$/.test(n));
        const plain = plainName ? join(againDir, plainName) : null;
        if (!plain) throw new Error(`${againDir.replace(ROOT + '/', '')} 里没有 L4_2048_0000N_.png：先按顺序拍 l4-running-lora-back`);
        const face = { left: 693, top: 400, width: 747, height: 747 };
        const pair = await sideBySide(readFileSync(plain), sharp[1].buf, { edge: 747, crop: face });
        const t = pngTexts(sharp[1].buf);
        saveResult('l4-sharpen-2048', pair, { prompt: t.prompt, workflow: t.workflow });
        console.log(`\n  l4-sharpen：左 ${plainName}（未锐化）、右 L4_sharpen_00001_（alpha 0.4），脸部裁剪 ${JSON.stringify(face)} 并排 ${pngSize(pair).width}×${pngSize(pair).height}`);
        return {};
      },
    });
  } },
  /** 第 49 步：在 缩放Latent（比例） 下面的空白处双击、输 ImageCropV2：第一条 图像裁剪（框出），第二条 按遮罩裁剪图像 */
  'l4-search-crop': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-crop', 49, 'ImageCropV2', /^图像裁剪/, l4lPos('crop'), { around: [LATUP_B], rows: [[1, /按遮罩裁剪图像/]] }); } },
  /** 第 50 步：图像裁剪 放到 缩放Latent（比例） 下面：面板上一行「未连接输入图像」、比例 自定义、X 0、Y 0、宽度 512、高度 512，每个数带加减号 */
  'l4-crop-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 50, 'ImageCropV2', l4lPos('crop'), { around: [LATUP_B] });
    if (a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 图像裁剪 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, latup: ${N(LATUP_B)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, panel: P.domRect('[data-node-id="${a.id}"] [data-widget-name="crop_region"]'), fields: [...document.querySelector('[data-node-id="${a.id}"]').querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')].map((e) => ({ tag: e.tagName, role: e.getAttribute('role'), value: e.value ?? e.innerText.trim() })), text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (JSON.stringify(a.fin.value.crop_region) !== JSON.stringify({ x: 0, y: 0, width: 512, height: 512 })) throw new Error(`刚加的 图像裁剪 的 crop_region 不对：${JSON.stringify(a.fin.value.crop_region)}`);
    console.log(`\n  图像裁剪（${a.id}）：面板 ${r.panel?.w.toFixed(0)}×${r.panel?.h.toFixed(0)}，框 ${r.fields.map((f) => `${f.tag}${f.role ? '[' + f.role + ']' : ''}=${f.value}`).join(' | ')}；节点文字「${r.text}」`);
    await centerOn(page, [LATUP_B, a.id], { scale: 1, vw: VP, shift: [0, 0] }); await blurWidget(page);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('放下之后还有弹层：' + JSON.stringify(left));
    const r2 = await rects(page, `({ n: ${N(a.id)}, latup: ${N(LATUP_B)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, panel: P.domRect('[data-node-id="${a.id}"] [data-widget-name="crop_region"]') })`);
    return shot(page, l4lCrop(union(r2.n, r2.latup), { pad: 70, minW: 900, minH: 700 }, VP), 'l4-crop-placed', [dotPin(r2.inn, '①', C.blue, 'left'), dotPin(r2.out, '②', C.blue)]);
  } },
  /** 第 51 步：锐化图像 右边的 图像 连到 图像裁剪 左边的 图像（真实拖动；连上了面板还是写着「未连接输入图像」） */
  'l4-link-sharpen-crop': { fresh: true, viewport: VP, async run(page) {
    const { png, r } = await dragLinkL4L(page, 'l4-link-sharpen-crop', 51, `${L4L_ID.sharpen}-out-0`, `${L4L_ID.crop}-in-0`, { extraIds: [L4L_ID.save2048], outLinks: 2, shift: [0, 0] });
    const text = await page.evaluate(`(document.querySelector('[data-node-id="${L4L_ID.crop}"]')?.innerText || '').replace(/\\s+/g, ' ')`);
    console.log(`\n  连上线之后 图像裁剪 的面板：${text.slice(0, 160)}`);
    return png;
  } },
  /** 第 52 步：填 图像裁剪 的四个数（真实输入）：比例 自定义不动，X 0、Y 448、宽度 2048、高度 1152（框出） */
  'l4-crop-params': { fresh: true, viewport: VP, async run(page) { return cropParamsShotL4L(page, 'l4-crop-params', 52); } },
  /** 第 53 步：在 图像裁剪 下面的空白处双击、输 SaveImage：第一条 保存图像（框出） */
  'l4-search-save-crop': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-save-crop', 53, 'SaveImage', /^保存图像/, l4lPos('saveCrop'), { around: [L4L_ID.crop] }); } },
  /** 第 54 步：保存图像 放到 图像裁剪 下面：① 左边「图片」输入圆点空着，② 文件名前缀 还是默认值 */
  'l4-save-crop-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 54, 'SaveImage', l4lPos('saveCrop'), { around: [L4L_ID.crop] });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, crop: ${N(L4L_ID.crop)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')} })`);
    return shot(page, l4lCrop(union(r.n, { x: r.crop.x, y: r.crop.y + r.crop.h - 120, w: r.crop.w, h: 120 }), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-crop-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 55 步：图像裁剪 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-crop-save': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-crop-save', 55, `${L4L_ID.crop}-out-0`, `${L4L_ID.saveCrop}-in-0`)).png; } },
  /** 第 56 步：把前缀改成 Anima/L4_crop */
  'l4-prefix-crop': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-crop', 56, L4L_ID.saveCrop, 'filename_prefix', PREFIX_CROP, { extraIds: [L4L_ID.crop], extra: `crop: ${N(L4L_ID.crop)}` }); } },
  /** 第 56 步的整幅：锐化、裁切接完（锐化图像 插在 VAE解码（分块） 和 保存图像 之间，图像裁剪 和它的 保存图像 在 缩放Latent（比例） 下面一列；这两个框出） */
  'l4-canvas-post': { fresh: true, viewport: VP_L4L, async run(page) {
    const r = await l4lCanvas(page, 56, l4lCanvasRects([...SECOND_STAGE, ...POST]));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP_L4L[0] - 100, VP_L4L[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l4-canvas-post', [
      { kind: 'box', x: r.neu[5].x - 10, y: r.neu[5].y - 40, w: r.neu[5].w + 20, h: r.neu[5].h + 50, color: C.green },
      { kind: 'box', x: r.neu[6].x - 10, y: r.neu[6].y - 40, w: r.neu[7].x + r.neu[7].w - r.neu[6].x + 20, h: r.neu[7].y + r.neu[7].h - r.neu[6].y + 50, color: C.amber },
    ]);
  } },
  /** 第 57 步：点「运行」（真实出图，不清缓存：只重跑 图像裁剪 和它的 保存图像，一两秒；× 红一下就变回灰，抓没抓到红的记在日志里）；产物 Anima/L4_crop_00001_ 2048 × 1152 → l4-crop-result；另存 figures-out/l4-front/l4-crop-result/ */
  'l4-running-crop': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-crop', 57, {
      progressNode: L4L_ID.crop, fast: true, free: false, extraIds: [L4L_ID.sharpen, L4L_ID.saveCrop], tag: 'l4-crop-result', shift: [0, 60],
      expect: (api, extra, check) => {
        const bad = [];
        const c = api[String(L4L_ID.crop)]?.inputs || {};
        if (JSON.stringify(c.crop_region) !== JSON.stringify({ x: 0, y: 448, width: 2048, height: 1152 }) || apiSrc(api, L4L_ID.crop, 'image') !== String(L4L_ID.sharpen)) bad.push(`图像裁剪 ${JSON.stringify(c)}`);
        if (apiSrc(api, L4L_ID.saveCrop, 'images') !== String(L4L_ID.crop) || api[String(L4L_ID.saveCrop)]?.inputs?.filename_prefix !== PREFIX_CROP) bad.push('保存图像（裁切）的 图片 / 前缀不对');
        const f = check(/^L4_crop_\d+_/); if (f.size.width !== 2048 || f.size.height !== 1152) bad.push(`L4_crop 是 ${f.size.width}×${f.size.height}`);
        return bad;
      },
      after: async ({ extra }) => {
        const crop = Object.entries(extra).find(([n]) => /^L4_crop_\d+_/.test(n));
        const t = pngTexts(crop[1].buf);
        saveResult('l4-crop-result', crop[1].buf, { prompt: t.prompt, workflow: t.workflow });
        return {};
      },
    });
  } },
  /** 第 59 步：在画布上方的空白处按住左键往下拖画布 120 px（真实拖动）：路线 A 那排从窗口顶上露出来，加载放大模型 在最左边；下面的节点跟着往下挪（整窗） */
  'l4-canvas-dragged-down': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l4lStage(58), 'L4_2048');
    await setView(page, L4_VIEW);
    await page.parkMouse(1500, 950); await sleep(300);
    const before = await rects(page, `({ up: ${N(UPMODEL_ID)}, sg: ${N(L4L_SG_ID)}, ks: ${N(KS_B)}, saveB: ${N(SAVE_B)} })`);
    const after = await dragCanvasDownL4L(page);
    const r = await rects(page, `({ up: ${N(UPMODEL_ID)}, sg: ${N(L4L_SG_ID)}, ks: ${N(KS_B)}, saveB: ${N(SAVE_B)}, scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], zoom: P.textRect(/^\\d+%$/) })`);
    console.log(`\n  拖之前：加载放大模型 y ${before.up.y.toFixed(0)}、Anima T2T y ${before.sg.y.toFixed(0)}；拖之后：加载放大模型 x ${r.up.x.toFixed(0)}–${(r.up.x + r.up.w).toFixed(0)} y ${r.up.y.toFixed(0)}、Anima T2T y ${r.sg.y.toFixed(0)}、路线 B 的 K采样器 y ${r.ks.y.toFixed(0)}；${r.zoom?.text} offset ${r.offset.map((v) => v.toFixed(1)).join(', ')}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l4-canvas-dragged-down', [{ kind: 'box', x: r.up.x - 6, y: r.up.y - 6, w: r.up.w + 12, h: r.up.h + 12, color: C.green }]);
  } },
  /** 第 60 步：在 Anima T2T 下方的空白处双击、输 UltimateSDUpscale（拖过画布之后的视图）：第一条 Ultimate SD Upscale（框出），第二条 (No Upscale)、第三条 (Custom Sample) */
  'l4-search-usdu': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-usdu', 60, 'UltimateSDUpscale', /^Ultimate SD Upscale/, l4lPos('usdu'), { view: L4L_VIEW, rows: [[1, /Ultimate SD Upscale \(No Upscale\)/], [2, /Ultimate SD Upscale \(Custom Sample\)/]] }); } },
  /** 第 61 步：Ultimate SD Upscale 放到 Anima T2T 下面：① 左边六个输入圆点 image、model、positive、negative、vae、upscale_model，② 右边一个 图像 圆点，③ 二十来栏英文控件从 upscale_by 2 到 batch_size 1 */
  'l4-usdu-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 61, 'UltimateSDUpscale', l4lPos('usdu'), { view: L4L_VIEW });
    if (a.fin.inputs.some((i) => i.includes('linked')) || a.fin.showAdvanced) throw new Error(`刚加的 Ultimate SD Upscale 不对：${JSON.stringify(a.fin)}`);
    if (a.fin.value.upscale_by !== 2 || a.fin.value.seed !== 0 || a.fin.value.steps !== 20 || a.fin.value.cfg !== 8 || a.fin.value.denoise !== 0.2 || a.fin.value.mode_type !== 'Linear' || a.fin.value.tile_width !== 512 || a.fin.value.batch_size !== 1) throw new Error(`Ultimate SD Upscale 刚加上的默认值不对：${JSON.stringify(a.fin.value)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, sg: ${N(L4L_SG_ID)}, ins: [0, 1, 2, 3, 4, 5].map((i) => P.slotRect(${a.id}, '${a.id}-in-' + i)), out: ${S(`${a.id}-out-0`)}, adv: P.domRect('[data-node-id="${a.id}"] [data-testid=advanced-inputs-button]'), text: (document.querySelector('[data-node-id="${a.id}"]')?.innerText || '').replace(/\\s+/g, ' ') })`);
    console.log(`\n  Ultimate SD Upscale（${a.id}）：${Math.round(r.n.w)}×${Math.round(r.n.h)}，「显示高级输入」按钮 ${r.adv ? '有' : '没有'}；节点文字「${r.text.slice(0, 500)}」`);
    if (r.adv?.w) throw new Error('Ultimate SD Upscale 上不该有「显示高级输入」按钮（21 个控件全露着）');
    // 放大节点画出来 748 高（模型 638）：按它自己居中，Anima T2T 只带底部一截
    await centerOn(page, [a.id], { scale: 1, vw: VP, shift: [0, 0] }); await blurWidget(page);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('放下之后还有弹层：' + JSON.stringify(left));
    const r2 = await rects(page, `({ n: ${N(a.id)}, sg: ${N(L4L_SG_ID)}, ins: [0, 1, 2, 3, 4, 5].map((i) => P.slotRect(${a.id}, '${a.id}-in-' + i)), out: ${S(`${a.id}-out-0`)} })`);
    const six = union(...r2.ins);
    return shot(page, l4lCrop(union(r2.n, { x: r2.sg.x, y: r2.sg.y + r2.sg.h - 60, w: r2.sg.w, h: 60 }), { pad: 60, minW: 900, minH: 800 }, VP), 'l4-usdu-placed', [{ kind: 'box', x: six.x - 6, y: six.y - 6, w: six.w + 12, h: six.h + 12, color: C.blue }, pinBeside(six, '①', C.blue, 'left'), dotPin(r2.out, '②', C.blue)]);
  } },
  /** 第 62 步：Anima T2T 右边的 图像 再拖一条出来，连到 Ultimate SD Upscale 的 image（真实拖动；图像 圆点上原来去 使用模型放大图像 的那条线还在） */
  'l4-link-image-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-image-usdu', 62, `${L4L_SG_ID}-out-0`, `${L4L_ID.usdu}-in-0`, { outLinks: 3, shift: [0, 0] })).png; } },
  /** 第 63–66 步：Anima T2T 的 model / positive / negative / VAE 各再拖一条到 Ultimate SD Upscale 的 model / positive / negative / vae（真实拖动） */
  'l4-link-model-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-model-usdu', 63, `${L4L_SG_ID}-out-2`, `${L4L_ID.usdu}-in-1`, { outLinks: 4, shift: [0, 0] })).png; } },
  'l4-link-positive-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-positive-usdu', 64, `${L4L_SG_ID}-out-3`, `${L4L_ID.usdu}-in-2`, { outLinks: 4, shift: [0, 0] })).png; } },
  'l4-link-negative-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-negative-usdu', 65, `${L4L_SG_ID}-out-4`, `${L4L_ID.usdu}-in-3`, { outLinks: 4, shift: [0, 0] })).png; } },
  'l4-link-vae-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-vae-usdu', 66, `${L4L_SG_ID}-out-5`, `${L4L_ID.usdu}-in-4`, { outLinks: 5, shift: [0, 0] })).png; } },
  /** 第 67 步：加载放大模型 右边的 放大模型 再拖一条，连到 Ultimate SD Upscale 的 upscale_model（真实拖动；放大模型 圆点上原来去 使用模型放大图像 的那条线还在） */
  'l4-link-upscale-model-usdu': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-upscale-model-usdu', 67, `${UPMODEL_ID}-out-0`, `${L4L_ID.usdu}-in-5`, { outLinks: 2, extraIds: [L4L_SG_ID], shift: [0, 0] })).png; } },
  /** 第 68 步：填 Ultimate SD Upscale 的参数（真实输入）：seed 框右边的按钮 → 固定值；seed 42、cfg 4、denoise 0.35、mode_type Chess、tile_width / tile_height 1024（六栏框出）；upscale_by 2、steps 20、euler / simple 和下面的不动 */
  'l4-usdu-params': { fresh: true, viewport: VP, async run(page) { return usduParamsShotL4L(page, 'l4-usdu-params', 68); } },
  /** 第 69 步：在 Ultimate SD Upscale 下面的空白处双击、输 SaveImage：第一条 保存图像（框出）。视图是第 70 步「不对的话」往上拖过画布之后的（L4L_VIEW_UP）：拖之前那块空白在底部控制条后面 */
  'l4-search-save-tiled': { fresh: true, viewport: VP, async run(page) { return searchShotL4L(page, 'l4-search-save-tiled', 69, 'SaveImage', /^保存图像/, l4lPos('saveTiled'), { view: L4L_VIEW_UP }); } },
  /** 第 70 步：保存图像 放到 Ultimate SD Upscale 下面（第 70 步「不对的话」：放下去落在底部控制条后面，先往上拖一下画布）：① 左边「图片」输入圆点空着，② 文件名前缀 还是默认值 */
  'l4-save-tiled-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL4L(page, 70, 'SaveImage', l4lPos('saveTiled'), { view: L4L_VIEW_UP });
    if (a.fin.value.filename_prefix !== 'ComfyUI' || a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 保存图像 不对：${JSON.stringify(a.fin)}`);
    await centerOn(page, [L4L_ID.usdu, a.id], { scale: 1, vw: VP, shift: [0, 0] }); await blurWidget(page);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('放下之后还有弹层：' + JSON.stringify(left));
    const r = await rects(page, `({ n: ${N(a.id)}, usdu: ${N(L4L_ID.usdu)}, inn: ${S(`${a.id}-in-0`)}, prefix: ${W(a.id, 'filename_prefix')} })`);
    console.log(`\n  保存图像（${a.id}）放在 ${JSON.stringify(a.fin.pos)}，Ultimate SD Upscale 底 ${Math.round(r.usdu.y + r.usdu.h)}，保存图像 顶 ${Math.round(r.n.y)}`);
    return shot(page, l4lCrop(union(r.n, { x: r.usdu.x, y: r.usdu.y + r.usdu.h - 140, w: r.usdu.w, h: 140 }), { pad: 70, minW: 900, minH: 500 }, VP), 'l4-save-tiled-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.prefix, '②', C.amber)]);
  } },
  /** 第 71 步：Ultimate SD Upscale 右边的 图像 连到 保存图像 左边的 图片 */
  'l4-link-usdu-save': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL4L(page, 'l4-link-usdu-save', 71, `${L4L_ID.usdu}-out-0`, `${L4L_ID.saveTiled}-in-0`, { extraIds: [L4L_ID.saveTiled], scale: 1 })).png; } },
  /** 第 72 步：把前缀改成 Anima/L4_tiled */
  'l4-prefix-tiled': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL4L(page, 'l4-prefix-tiled', 72, L4L_ID.saveTiled, 'filename_prefix', PREFIX_TILED, { extraIds: [], extra: `usdu: ${N(L4L_ID.usdu)}` }); } },
  /** 第 72 步的整幅：分块放大接完（Ultimate SD Upscale 在 Anima T2T 下面，六条线接过来，保存图像 在它下面；这两个框出） */
  'l4-canvas-tiled': { fresh: true, viewport: VP_L4L, async run(page) {
    const r = await l4lCanvas(page, 72, l4lCanvasRects([...SECOND_STAGE, ...POST, ...TILED]));
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP_L4L[0] - 100, VP_L4L[1] - 60); await page.call('nextFrame');
    const box = union(r.neu[8], r.neu[9]);
    return shot(page, r.clip, 'l4-canvas-tiled', [{ kind: 'box', x: box.x - 10, y: box.y - 10, w: box.w + 20, h: box.h + 20, color: C.green }]);
  } },
  /** 第 73 步：点「运行」（真实出图，不清缓存：Anima T2T 走缓存，只跑 Ultimate SD Upscale，四块各 20 步约一分半；进度条在它顶上，一块走一轮）；
   *  产物 Anima/L4_tiled_00001_ 2048 × 2048 → l4-tiled（新登记）；另存 figures-out/l4-front/l4-tiled/ */
  'l4-running-tiled': { fresh: true, viewport: VP, async run(page) {
    return l4lRunShot(page, 'l4-running-tiled', 72, {
      progressNode: L4L_ID.usdu, minProgress: 0.1, free: false, extraIds: [L4L_ID.saveTiled], tag: 'l4-tiled', shift: [0, -60], maxScale: 1,
      expect: (api, extra, check) => {
        const bad = [];
        const u = api[String(L4L_ID.usdu)]?.inputs || {};
        if (u.upscale_by !== 2 || u.seed !== 42 || u.steps !== 20 || u.cfg !== 4 || u.sampler_name !== 'euler' || u.scheduler !== 'simple' || u.denoise !== 0.35 || u.mode_type !== 'Chess' || u.tile_width !== 1024 || u.tile_height !== 1024 || u.tile_padding !== 32 || u.seam_fix_mode !== 'None' || u.force_uniform_tiles !== true || u.tiled_decode !== false || u.batch_size !== 1) bad.push(`Ultimate SD Upscale ${JSON.stringify(u)}`);
        for (const [inp, from] of [['image', `${L4L_SG_ID}:${IN_DEC}`], ['model', `${L4L_SG_ID}:${IN_SWITCH}`], ['positive', `${L4L_SG_ID}:${IN_POS}`], ['negative', `${L4L_SG_ID}:${IN_NEG}`], ['vae', `${L4L_SG_ID}:${IN_VAE}`], ['upscale_model', String(UPMODEL_ID)]]) if (apiSrc(api, L4L_ID.usdu, inp) !== from) bad.push(`Ultimate SD Upscale 的 ${inp} 来自 ${JSON.stringify(u[inp])}，不是 ${from}`);
        if (apiSrc(api, L4L_ID.saveTiled, 'images') !== String(L4L_ID.usdu) || api[String(L4L_ID.saveTiled)]?.inputs?.filename_prefix !== PREFIX_TILED) bad.push('保存图像（分块放大）的 图片 / 前缀不对');
        const f = check(/^L4_tiled_\d+_/); if (f.size.width !== 2048 || f.size.height !== 2048) bad.push(`L4_tiled 是 ${f.size.width}×${f.size.height}`);
        return bad;
      },
      after: async ({ extra }) => {
        const tiled = Object.entries(extra).find(([n]) => /^L4_tiled_\d+_/.test(n));
        const t = pngTexts(tiled[1].buf);
        saveResult('l4-tiled', tiled[1].buf, { prompt: t.prompt, workflow: t.workflow });
        return {};
      },
    });
  } },
  /** 第 75 步：实验记录本「生成扫描」其它变量 五行（先补上 03-04 留下的六行和基线） */
  'l4-lab-log-2048': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL4L(page, 75);
    return captureLab(page, 'l4-lab-log-2048');
  } },
  /** 第 76 步：点「+ 今日基线」，照着改：模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 写 2048² 那一句 */
  'l4-baseline-2048': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL4L(page, 76);
    return captureLab(page, 'l4-baseline-2048');
  } },
  // ======================= 04-01 的步骤图（l5-*，2026-12-06；各步的工作流状态在 l5-stage.mjs；辅助函数在下面「04-01 步骤图的辅助函数」）=======================
  /** 第 1 步：点侧栏「工作流」，再点列表里的 T2T（真实路径）：03-03 存下时的视图 82%，「工作流」面板和右侧面板都开着；面板里 T2T 那一行框出 */
  'l5-canvas-opened': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    const r = await openT2TPanelL5(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}；视图 ${r.ds.scale.toFixed(3)} offset ${r.ds.offset.map((v) => v.toFixed(1)).join(', ')}（${r.zoom?.text}）；Anima T2T x ${r.sg.x.toFixed(0)}–${(r.sg.x + r.sg.w).toFixed(0)} y ${r.sg.y.toFixed(0)}–${(r.sg.y + r.sg.h).toFixed(0)}；分辨率选择器 x ${r.rs.x.toFixed(0)}–${(r.rs.x + r.rs.w).toFixed(0)}；保存图像 x ${r.save.x.toFixed(0)}–${(r.save.x + r.save.w).toFixed(0)}；面板右缘 ${(r.panel.x + r.panel.w).toFixed(0)}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 'l5-canvas-opened', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
    ]);
  } },
  /** 第 2 步：点「工作流」面板右上角的 ×（真实点击）：面板收起，画布从左边图标栏旁边开始，三个节点整个露出来；Anima T2T 右边那个 图像 圆点框出 */
  'l5-panel-closed': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    const { s2 } = await l5Steps1to4(page, 2);
    console.log(`\n  收面板后：Anima T2T x ${s2.sg.x.toFixed(0)}–${(s2.sg.x + s2.sg.w).toFixed(0)}，分辨率选择器 x ${s2.rs.x.toFixed(0)}，图像 圆点 (${s2.out.x.toFixed(0)}, ${s2.out.y.toFixed(0)})；节点文字「${s2.text}」`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-panel-closed', [{ kind: 'box', x: s2.out.x - 8, y: s2.out.y - 8, w: s2.out.w + 16, h: s2.out.h + 16, color: C.green }]);
  } },
  /** 第 3 步：在 T2T 的标签页上点右键「另存为」、输 L5 回车（真实的另存为，写 workflows/L5.json，after 钩子删）：多出叫 L5 的标签页（框出），T2T 的还在 */
  'l5-tab-l5': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    const { saved } = await l5Steps1to4(page, 3);
    console.log(`\n  标签页：${saved.tabs.join(' | ')}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], 600) }, 'l5-tab-l5', [
      { kind: 'box', x: saved.l5.x - 4, y: -1, w: saved.l5.w + 8, h: 40, color: C.green },
      { kind: 'box', x: saved.t2t.x - 4, y: -1, w: saved.t2t.w + 8, h: 40, color: C.blue },
    ]);
  } },
  /** 第 4 步：在空白处滚轮向下滚四下（真实滚轮，鼠标在 保存图像 右边）：右下角的百分比 82% → 56% 左右 */
  'l5-zoomed-out': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    const { zoom } = await l5Steps1to4(page, 4);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    const z = await rects(page, `({ zoom: P.textRect(/^\\d+%$/), nodes: ${l5Nodes([L5_SG_ID, L5_RS_ID, L5_SAVE_ID])} })`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-zoomed-out', [{ kind: 'box', x: z.zoom.x - 6, y: z.zoom.y - 4, w: z.zoom.w + 12, h: z.zoom.h + 8, color: C.green }]);
  } },
  /** 第 5 步：点 Anima T2T 底部的「进入子图」（真实点击）：面包屑 L5 / Anima T2T，子图里的 17 个节点（前端适应视图） */
  'l5-subgraph-inside': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    await l5Steps1to4(page, 4);
    const s = await enterSubgraphL5(page);
    if (s.nodesN !== 17 || s.inputs.length !== 10) throw new Error(`刚进子图应该是 17 个内层节点、括号 10 行：${JSON.stringify({ nodesN: s.nodesN, inputs: s.inputs })}`);
    console.log(`\n  面包屑「${s.crumbText}」；K采样器 ${JSON.stringify(s.ksPos)} 屏幕 (${s.ks.x.toFixed(0)}, ${s.ks.y.toFixed(0)})；输出括号在右侧面板（${s.right?.x?.toFixed(0)}）后面`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-subgraph-inside', [{ kind: 'box', x: s.ksTitle.x - 6, y: s.ksTitle.y - 4, w: s.ksTitle.w + 12, h: s.ksTitle.h + 8, color: C.blue }]);
  } },
  /** 第 6 步：按住 K采样器 的标题栏往下拖（真实拖动）到标题栏和中间那个 切换 的下沿差不多平 */
  'l5-ksampler-dragged': { fresh: true, viewport: VP, before: installL5, after: removeL5, async run(page) {
    await l5Steps1to4(page, 4);
    await enterSubgraphL5(page);
    const { after } = await dragKSamplerDownL5(page);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-ksampler-dragged', [{ kind: 'box', x: after.ksTitle.x - 6, y: after.ksTitle.y - 4, w: after.ksTitle.w + 12, h: after.ksTitle.h + 8, color: C.green }]);
  } },
  /** 第 7 步：在 切换 右边、K采样器 原来那块空地上双击、输 AnimaLLLiteApply（子图里真实的搜索框）：只有一条，应用 Anima LLLite（框出） */
  'l5-search-apply': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-apply', 7, 'AnimaLLLiteApply', /^应用 Anima LLLite/, [1530, 90], { inner: true, around: [L5_IN_SWITCH, L5_IN_KS] }); } },
  /** 第 8 步：应用 Anima LLLite 放到 切换 右边、K采样器 的上面（真实搜索框回车、挪过去点一下）：左边四个圆点 模型 / 模型补丁 / 图像 / 掩码，三栏 强度 1.00 / 起始百分比 0.000 / 结束百分比 1.000，右边一个 模型 圆点，BETA 角标 */
  'l5-apply-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 8, 'AnimaLLLiteApply', [1530, 90], { inner: true, around: [L5_IN_SWITCH, L5_IN_KS] });
    if (a.fin.value.strength !== 1 || a.fin.value.start_percent !== 0 || a.fin.value.end_percent !== 1 || a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`应用 Anima LLLite 刚加上的默认值不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, sw: ${N(L5_IN_SWITCH)}, ks: ${N(L5_IN_KS)}, in: [0, 1, 2, 3].map((k) => P.slotRect(${a.id}, '${a.id}-in-' + k)), out: ${S(`${a.id}-out-0`)}, str: ${W(a.id, 'strength')}, start: ${W(a.id, 'start_percent')}, end: ${W(a.id, 'end_percent')}, beta: P.textRect(/BETA/) })`);
    console.log(`\n  应用 Anima LLLite（${a.id}）：节点文字「${a.fin.text}」；BETA ${!!r.beta}`);
    const dots = union(...r.in.filter(Boolean)), rows = union(r.str.row, r.start.row, r.end.row);
    return shot(page, insideClip({ right: null }, union(r.n, { x: r.sw.x - 10, y: r.sw.y - 10, w: r.sw.w + 10, h: r.sw.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-apply-placed', [
      { kind: 'box', x: dots.x - 6, y: dots.y - 6, w: dots.w + 12, h: dots.h + 12, color: C.pink }, pin(dots.x - 26, dots.y + dots.h / 2, '①', C.pink),
      { kind: 'box', x: rows.x - 3, y: rows.y - 3, w: rows.w + 6, h: rows.h + 6, color: C.green }, pinBeside({ x: rows.x, y: rows.y, w: rows.w, h: rows.h }, '②', C.green, 'left'),
      dotPin(r.out, '③', C.pink),
      ...(r.beta ? [{ kind: 'box', x: r.beta.x - 6, y: r.beta.y - 4, w: r.beta.w + 12, h: r.beta.h + 8, color: C.amber }, pinNear(r.beta, 0, '④', C.amber)] : []),
    ]);
  } },
  /** 第 9 步：在 切换 下面、应用 Anima LLLite 左边的空地上双击、输 ModelPatchLoader（子图里）：只有一条，加载模型补丁（框出） */
  'l5-search-patch': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-patch', 9, 'ModelPatchLoader', /^加载模型补丁/, [1147, 189], { inner: true, around: [L5_IN_SWITCH, L5_IN_APPLY] }); } },
  /** 第 10 步：加载模型补丁 放到 切换 的正下方、应用 Anima LLLite 的左边（真实放下）：一栏 名称 anima-lllite-any-test-like-v2.safetensors（框出），右边 模型补丁 圆点，BETA 角标 */
  'l5-patch-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 10, 'ModelPatchLoader', [1147, 189], { inner: true, around: [L5_IN_SWITCH, L5_IN_APPLY] });
    if (a.fin.value.name !== PATCH_ANY || a.fin.inputs[0].includes('linked')) throw new Error(`加载模型补丁 刚加上的默认值不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, sw: ${N(L5_IN_SWITCH)}, apply: ${N(L5_IN_APPLY)}, name: ${W(a.id, 'name')}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  加载模型补丁（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, insideClip({ right: null }, union(r.n, { x: r.sw.x - 10, y: r.sw.y - 10, w: r.sw.w + 10, h: r.sw.h + 10 }), { pad: 70, minW: 900, minH: 500 }, VP), 'l5-patch-placed', [...rowPin(r.name, '①', C.green), dotPin(r.out, '②', C.pink)]);
  } },
  /** 第 11 步：加载模型补丁 右边的 模型补丁 连到 应用 Anima LLLite 左边的 模型补丁（子图里真实拖动） */
  'l5-link-patch-apply': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-patch-apply', 11, `${L5_IN_PATCH}-out-0`, `${L5_IN_APPLY}-in-1`, { inner: true, extraIds: [L5_IN_SWITCH] })).png; } },
  /** 第 12 步：切换 右边的 输出 再拖一条，连到 应用 Anima LLLite 左边的 模型（切换 到 K采样器 的那条还在） */
  'l5-link-switch-apply': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-switch-apply', 12, `${L5_IN_SWITCH}-out-0`, `${L5_IN_APPLY}-in-0`, { inner: true, extraIds: [L5_IN_KS, L5_IN_PATCH], outLinks: 2 })).png; } },
  /** 第 13 步：把 应用 Anima LLLite 右边的 模型 拖到 K采样器 左边接着线的 模型 圆点上松手（顶掉切换 直连的那条；子图里真实拖动，核连线数不变、来源换成 应用） */
  'l5-link-apply-ksampler': { fresh: true, viewport: VP, async run(page) {
    const { png, r } = await dragLinkL5(page, 'l5-link-apply-ksampler', 13, `${L5_IN_APPLY}-out-0`, `${L5_IN_KS}-in-0`, { inner: true, extraIds: [L5_IN_SWITCH, L5_IN_PATCH] });
    const s = await l5Inside(page);
    if (s.ksModelFrom !== String(L5_IN_APPLY) || s.applyModelFrom !== String(L5_IN_SWITCH)) throw new Error(`顶掉之后 K采样器 的 模型 来自 ${s.ksModelFrom}、应用 的 模型 来自 ${s.applyModelFrom}`);
    return png;
  } },
  /** 第 14 步：看一眼 应用 Anima LLLite 的三个数（不走真实路径）：三栏 强度 1.00、起始百分比 0.000、结束百分比 1.000 框出 */
  'l5-apply-params': { fresh: true, viewport: VP, async run(page) {
    const { r } = await l5InsideFocus(page, 13, [L5_IN_APPLY], `({ n: ${N(L5_IN_APPLY)}, str: ${W(L5_IN_APPLY, 'strength')}, start: ${W(L5_IN_APPLY, 'start_percent')}, end: ${W(L5_IN_APPLY, 'end_percent')}, shown: ['strength', 'start_percent', 'end_percent'].map((w) => document.querySelector('[data-node-id="${L5_IN_APPLY}"] [data-widget-name="' + w + '"] input')?.value) })`, { pad: 60, minW: 900, minH: 500 });
    if (JSON.stringify(r.shown) !== JSON.stringify(['1.00', '0.000', '1.000'])) throw new Error(`应用 Anima LLLite 的三栏显示 ${JSON.stringify(r.shown)}，不是 1.00 / 0.000 / 1.000`);
    console.log(`\n  三栏框里显示 ${r.shown.join(' | ')}`);
    const rows = union(r.str.row, r.start.row, r.end.row);
    return shot(page, insideClip({ right: null }, r.n, { pad: 60, minW: 900, minH: 500 }, VP), 'l5-apply-params', [{ kind: 'box', x: rows.x - 3, y: rows.y - 3, w: rows.w + 6, h: rows.h + 6, color: C.green }, ...[r.str, r.start, r.end].map((w, k) => rowPin(w, ['①', '②', '③'][k], C.green)).flat().filter((p) => p.kind === 'pin')]);
  } },
  /** 第 15 步：把 应用 Anima LLLite 左边的 图像 圆点拖到画布最左边输入括号最下面的灰点上松手（子图里真实拖动）：括号里多出一行 image，一条线连到 应用 的 图像 */
  'l5-expose-image': { fresh: true, viewport: VP, async run(page) {
    await l5InsideView(page, 14);
    const { before, after } = await exposeImageL5(page);
    const r = await rects(page, `({ apply: ${N(L5_IN_APPLY)}, dot: ${S(`${L5_IN_APPLY}-in-2`)} })`);
    const br = inBracketRect(after);
    const color = await page.call('slotColor', `${L5_IN_APPLY}-in-2`) || C.blue;
    console.log(`\n  括号屏幕 x ${br.x.toFixed(0)}–${(br.x + br.w).toFixed(0)} y ${br.y.toFixed(0)}–${(br.y + br.h).toFixed(0)}；应用 的 图像 圆点 (${r.dot.x.toFixed(0)}, ${r.dot.y.toFixed(0)})`);
    return shot(page, { x: CANVAS_MIN.x, y: Math.max(0, Math.min(br.y, r.apply.y) - 40), width: Math.min(VP[0], Math.ceil(r.apply.x + r.apply.w + 40)) - CANVAS_MIN.x, height: Math.min(VP[1] - Math.max(0, Math.min(br.y, r.apply.y) - 40), Math.max(br.y + br.h, r.apply.y + r.apply.h) + 40) }, 'l5-expose-image', [dotPin({ x: r.dot.x, y: r.dot.y, w: r.dot.w, h: r.dot.h }, '①', color), pin(after.inSlots[10].screen.x - 26, after.inSlots[10].screen.y, '②', color)]);
  } },
  /** 第 15 步后面那张（不走真实路径）：整幅子图，补丁接完的样子（应用 在 切换 右边、K采样器 往下拖过，加载模型补丁 在 切换 下面，括号最下面多一行 image） */
  'l5-subgraph-patched': { fresh: true, viewport: VP, async run(page) {
    const s = await l5InsideView(page, 15);
    if (s.inputs.length !== 11 || s.nodesN !== 19 || s.innerLinks !== 34) throw new Error(`第 15 步的子图不对：${JSON.stringify({ inputs: s.inputs.length, nodesN: s.nodesN, links: s.innerLinks })}`);
    console.log(`\n  整幅子图：视图 ${s.scale.toFixed(3)} offset ${s.offset.map((v) => v.toFixed(0)).join(', ')}；K采样器 ${JSON.stringify(s.ksPos)} 应用 ${JSON.stringify(s.applyPos)} 补丁 ${JSON.stringify(s.patchPos)}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-subgraph-patched', [{ kind: 'box', x: inBracketRect(s).x - 6, y: inBracketRect(s).y - 6, w: inBracketRect(s).w + 12, h: inBracketRect(s).h + 12, color: C.green }]);
  } },
  /** 第 16 步：点面包屑上的 L5（真实点击）回到外面：Anima T2T 左上角多一个 image 圆点（在 width 上面，框出） */
  'l5-back-outside': { fresh: true, viewport: VP, async run(page) {
    await l5InsideView(page, 15);
    const r = await l5BackOutside(page);
    return shot(page, l4lCrop(union(r.sg, r.rs, r.save), { pad: 60, minW: 1000, minH: 600 }, VP), 'l5-back-outside', [{ kind: 'box', x: r.imageDot.x - 8, y: r.imageDot.y - 8, w: r.imageDot.w + 16, h: r.imageDot.h + 16, color: C.green }]);
  } },
  /** 第 17 步：点一下 Anima T2T 的标题栏，点工具栏里的「编辑子图组件」（真实点击）：右侧面板换成两栏 */
  'l5-promote-panel': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditorL5(page, 16);
    console.log(`\n  「节点上显示」${s.rows.shown.length} 行；「隐藏/嵌套参数」${s.rows.hidden.length} 行：${s.rows.hidden.map((q) => q.text).join(' | ')}`);
    const edit = s.tb.buttons.find((b) => b.aria === '编辑子图组件');
    return shot(page, { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: VP[0] - CANVAS_MIN.x, height: VP[1] - CANVAS_MIN.y }, 'l5-promote-panel', [{ kind: 'box', x: s.tb.rect.x - 3, y: s.tb.rect.y - 3, w: s.tb.rect.w + 6, h: s.tb.rect.h + 6, color: C.amber }, pin(edit.r.x + edit.r.w / 2, edit.r.y - 22, '①', C.amber), { kind: 'box', x: s.rows.panel.x - 3, y: s.rows.panel.y - 3, w: s.rows.panel.w + 6, h: Math.min(s.rows.panel.h, VP[1] - s.rows.panel.y - 10) + 6, color: C.green }]);
  } },
  /** 第 18 步：在右侧面板上滚轮向下滚，滚到「隐藏/嵌套参数」栏的最下面（真实滚轮）：strength 那一行框出 */
  'l5-promote-panel-scrolled': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditorL5(page, 16);
    const sc = await scrollPanel(page, 99999);
    const rows = await editorRows(page);
    const row = rows.hidden.find((q) => /应用 Anima LLLite\s+strength/.test(q.text));
    if (!row) throw new Error(`滚到最下面也没看到「应用 Anima LLLite strength」那一行：${rows.hidden.slice(-6).map((q) => q.text).join(' | ')}`);
    console.log(`\n  面板滚到 ${sc.scrollTop}/${sc.max}；最下面几行：${rows.hidden.slice(-6).map((q) => q.text).join(' | ')}`);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: VP[0] - CANVAS_MIN.x, height: VP[1] - CANVAS_MIN.y }, 'l5-promote-panel-scrolled', [{ kind: 'box', x: row.r.x - 2, y: row.r.y - 2, w: row.r.w + 4, h: row.r.h + 4, color: C.amber }]);
  } },
  /** 第 19 步：点「应用 Anima LLLite strength」右边的眼睛图标（真实点击）：那一行跳到上面一栏；Anima T2T 最下面多一栏 strength 1.00 的数字框 */
  'l5-strength-promoted': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditorL5(page, 16);
    await scrollPanel(page, 99999);
    const eye = await rects(page, `(() => { const P = window.__shot; const row = [...document.querySelectorAll('[data-testid=subgraph-editor-hidden-section] [data-testid=subgraph-widget-item]')].find((e) => /应用 Anima LLLite\\s+strength/.test(e.innerText)); if (!row) return null; const b = row.querySelector('[data-testid=subgraph-widget-toggle]'); const c = P.center(b); const el = document.elementFromPoint(c.x, c.y); return { ...c, r: P.rect(row), btn: P.rect(b), covered: el !== b && !b.contains(el) }; })()`);
    if (!eye || eye.covered) throw new Error(`「应用 Anima LLLite strength」那一行${eye ? '的眼睛被盖着' : '找不到'}`);
    await page.click(eye.x, eye.y); await sleep(900);
    const r = await rects(page, `({ sg: ${N(L5_SG_ID)}, inputs: app.graph._nodes.find((n) => String(n.id) === '${L5_SG_ID}').inputs.map((i) => i.name), row: ${W(L5_SG_ID, 'strength')}, dot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-11'), panel: P.t2tPanelRect() })`);
    await scrollPanel(page, -99999);
    const rows = await editorRows(page);
    const moved = rows.shown.find((q) => /应用 Anima LLLite\s+strength/.test(q.text));
    if (r.inputs.length !== 12 || r.inputs.at(-1) !== 'strength' || !r.dot || !r.row?.ctrl || !moved) throw new Error(`提升 strength 之后不对：${JSON.stringify({ inputs: r.inputs, dot: !!r.dot, row: !!r.row?.ctrl, moved: !!moved })}`);
    console.log(`\n  点眼睛：inputs ${r.inputs.join(',')}；实例上 strength 一栏显示 ${await page.evaluate(`document.querySelector('[data-node-id="${L5_SG_ID}"] [data-widget-name="strength"] input')?.value`)}；那一行现在 y ${moved.r.y.toFixed(0)}`);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: VP[0] - CANVAS_MIN.x, height: VP[1] - CANVAS_MIN.y }, 'l5-strength-promoted', [{ kind: 'box', x: moved.r.x - 2, y: moved.r.y - 2, w: moved.r.w + 4, h: moved.r.h + 4, color: C.amber }, { kind: 'box', x: r.row.row.x - 2, y: r.row.row.y - 2, w: r.row.row.w + 4, h: r.row.row.h + 4, color: C.green }]);
  } },
  /** 第 20 步：在空白处点一下（真实点击）：面板换回工作流总览，Anima T2T 左上角是 image 圆点、最下面是 strength 1.00 那一栏 */
  'l5-instance-ports': { fresh: true, viewport: VP, async run(page) {
    const s = await openEditorL5(page, 16);
    await scrollPanel(page, 99999);
    const eye = await rects(page, `(() => { const P = window.__shot; const row = [...document.querySelectorAll('[data-testid=subgraph-editor-hidden-section] [data-testid=subgraph-widget-item]')].find((e) => /应用 Anima LLLite\\s+strength/.test(e.innerText)); const b = row?.querySelector('[data-testid=subgraph-widget-toggle]'); return b ? P.center(b) : null; })()`);
    if (!eye) throw new Error('「应用 Anima LLLite strength」那一行找不到');
    await page.click(eye.x, eye.y); await sleep(900);
    await clickBlank(page, 1250, 300);
    await page.call('rightPanel', true);
    await hideOverlays(page);
    const r = await rects(page, `({ sg: ${N(L5_SG_ID)}, inputs: app.graph._nodes.find((n) => String(n.id) === '${L5_SG_ID}').inputs.map((i) => i.name), imageDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-10'), widthDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-0'), strengthDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-11'), row: ${W(L5_SG_ID, 'strength')}, tb: !!document.querySelector('[data-testid=selection-toolbox]'), sel: P.selectedIds(), overview: !document.querySelector('[data-testid=subgraph-editor-shown-section]') })`);
    if (r.tb || r.sel.length || !r.overview || !r.imageDot || !r.strengthDot || !r.row?.ctrl) throw new Error(`点空白之后不对：${JSON.stringify({ tb: r.tb, sel: r.sel, overview: r.overview })}`);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, l4lCrop(r.sg, { pad: 40, minW: 900, minH: 600 }, VP), 'l5-instance-ports', [{ kind: 'box', x: r.imageDot.x - 8, y: r.imageDot.y - 8, w: r.imageDot.w + 16, h: r.imageDot.h + 16, color: C.green }, { kind: 'box', x: r.row.row.x - 2, y: r.row.row.y - 2, w: r.row.row.w + 4, h: r.row.row.h + 4, color: C.green }]);
  } },
  /** 第 21 步：在 分辨率选择器 左上方的空白处双击、输 LoadImage：第一条 加载图像（框出），第二条 加载图像（来自输出） */
  'l5-search-loadimage': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-loadimage', 21, 'LoadImage', /^加载图像/, l5Pos('loadImage'), { around: [L5_RS_ID, L5_SG_ID], rows: [[1, /加载图像（来自输出）/]] }); } },
  /** 第 22 步：加载图像 放到 分辨率选择器 的左上方（真实搜索框回车、放下；输入目录里只有 L0_00001_.png，刚加上就自动选上）：图像 一栏 L0_00001_.png（框出）、预览 1024 x 1024，右边 图像 / 遮罩 两个圆点 */
  'l5-loadimage-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 22, 'LoadImage', l5Pos('loadImage'), { around: [L5_RS_ID, L5_SG_ID] });
    if (a.fin.value.image !== 'L0_00001_.png') throw new Error(`刚加的 加载图像 没有自动选上 L0_00001_.png：${JSON.stringify(a.fin.value)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, rs: ${N(L5_RS_ID)}, image: ${W(a.id, 'image')}, main: P.domRect('[data-node-id="${a.id}"] [data-testid=main-image]'), out: ${S(`${a.id}-out-0`)}, mask: ${S(`${a.id}-out-1`)} });`);
    if (!r.main?.w) throw new Error('加载图像 上没有预览图');
    console.log(`\n  加载图像（${a.id}）：${a.fin.widgets.join(' | ')}；预览 ${r.main.w.toFixed(0)}×${r.main.h.toFixed(0)}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.rs.x - 10, y: r.rs.y - 10, w: r.rs.w + 10, h: r.rs.h + 10 }), { pad: 70, minW: 1000, minH: 700 }, VP), 'l5-loadimage-placed', [...rowPin(r.image, '①', C.green), dotPin(r.out, '②', C.blue), pinNear(r.mask, 0, '③', C.blue)]);
  } },
  /** 第 23 步：在 加载图像 右边的空白处双击、输 Canny：第一条 Canny边缘检测（框出），后两条是别的模型的 Canny 蓝图 */
  'l5-search-canny': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-canny', 23, 'Canny', /^Canny边缘检测/, l5Pos('canny'), { around: [L5_ID.loadImage], rows: [[1, /Canny to Video/], [2, /Canny to Image/]] }); } },
  /** 第 24 步：Canny边缘检测 放到 加载图像 的右边（真实放下）：左边 图像 圆点，中间两栏 低阈值 0.40、高阈值 0.80（框出），右边 图像 圆点 */
  'l5-canny-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 24, 'Canny', l5Pos('canny'), { around: [L5_ID.loadImage] });
    if (a.fin.value.low_threshold !== 0.4 || a.fin.value.high_threshold !== 0.8) throw new Error(`Canny边缘检测 刚加上的默认值不对：${JSON.stringify(a.fin.value)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, load: ${N(L5_ID.loadImage)}, inn: ${S(`${a.id}-in-0`)}, low: ${W(a.id, 'low_threshold')}, high: ${W(a.id, 'high_threshold')}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  Canny边缘检测（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, r.load), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-canny-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.low, '②', C.green), ...rowPin(r.high, '③', C.green), dotPin(r.out, '④', C.blue)]);
  } },
  /** 第 25 步：加载图像 右边的 图像 连到 Canny边缘检测 左边的 图像（真实拖动） */
  'l5-link-loadimage-canny': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-loadimage-canny', 25, `${L5_ID.loadImage}-out-0`, `${L5_ID.canny}-in-0`)).png; } },
  /** 第 26 步：点 低阈值 的数字框、Ctrl+A、输 0.17、回车；高阈值 同样 0.45（真实输入）：两栏 0.17 / 0.45 框出 */
  'l5-canny-thresholds': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await l5Focus(page, 25, [L5_ID.canny, L5_ID.loadImage], `({ n: ${N(L5_ID.canny)}, load: ${N(L5_ID.loadImage)} })`, { pad: 80, minW: 1000, minH: 600 });
    await typeWidget(page, L5_ID.canny, 'low_threshold', '0.17');
    await typeWidget(page, L5_ID.canny, 'high_threshold', '0.45');
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
    const r2 = await rects(page, `({ n: ${N(L5_ID.canny)}, load: ${N(L5_ID.loadImage)}, low: ${W(L5_ID.canny, 'low_threshold')}, high: ${W(L5_ID.canny, 'high_threshold')} })`);
    const vals = await page.evaluate(`['low_threshold', 'high_threshold'].map((w) => window.__shot.widget(${L5_ID.canny}, w))`);
    if (vals[0] !== 0.17 || vals[1] !== 0.45) throw new Error(`Canny 的两个阈值填完是 ${JSON.stringify(vals)}`);
    const shown = await page.evaluate(`['low_threshold', 'high_threshold'].map((w) => document.querySelector('[data-node-id="${L5_ID.canny}"] [data-widget-name="' + w + '"] input')?.value)`);
    console.log(`\n  低阈值 / 高阈值 框里 ${shown.join(' / ')}（模型 ${JSON.stringify(vals)}）`);
    return shot(page, clip, 'l5-canny-thresholds', [...rowPin(r2.low, '①', C.green), ...rowPin(r2.high, '②', C.green)]);
  } },
  /** 第 27 步：在 Canny边缘检测 右边的空白处双击、输 ImageInvert：只有一条，反转图像（框出） */
  'l5-search-invert': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-invert', 27, 'ImageInvert', /^反转图像/, l5Pos('invert'), { around: [L5_ID.canny] }); } },
  /** 第 28 步：反转图像 放到 Canny边缘检测 的右边（真实放下）：一个小节点，左边 图像 圆点、右边 图像 圆点 */
  'l5-invert-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 28, 'ImageInvert', l5Pos('invert'), { around: [L5_ID.canny] });
    if (a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 反转图像 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, canny: ${N(L5_ID.canny)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  反转图像（${a.id}）：${a.fin.outputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, r.canny), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-invert-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue)]);
  } },
  /** 第 29 步：Canny边缘检测 右边的 图像 连到 反转图像 左边的 图像（真实拖动） */
  'l5-link-canny-invert': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-canny-invert', 29, `${L5_ID.canny}-out-0`, `${L5_ID.invert}-in-0`)).png; } },
  /** 第 30 步：在 反转图像 右边的空白处双击、输 PreviewImage：第一条 预览图像（框出），第二条 预览遮罩，第三条起是 Impact Pack 的 图像发送器 */
  'l5-search-preview': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-preview', 30, 'PreviewImage', /^预览图像/, l5Pos('preview'), { around: [L5_ID.invert], rows: [[1, /预览遮罩/], [2, /图像发送器/]] }); } },
  /** 第 31 步：预览图像 放到 反转图像 的右边（真实放下）：左边 图像 圆点，右边 images 圆点，里面空着 */
  'l5-preview-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 31, 'PreviewImage', l5Pos('preview'), { around: [L5_ID.invert] });
    if (a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 预览图像 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inv: ${N(L5_ID.invert)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  预览图像（${a.id}）：${a.fin.outputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, r.inv), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-preview-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue)]);
  } },
  /** 第 32 步：反转图像 右边的 图像 再拖一条，连到 预览图像 左边的 图像（真实拖动） */
  'l5-link-invert-preview': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-invert-preview', 32, `${L5_ID.invert}-out-0`, `${L5_ID.preview}-in-0`, { outLinks: 1 })).png; } },
  /** 第 33 步：在 反转图像 下面的空白处双击、输 GetImageSize：只有一条，获取图像尺寸（框出） */
  'l5-search-getsize': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-getsize', 33, 'GetImageSize', /^获取图像尺寸/, l5Pos('getSize'), { around: [L5_ID.invert, L5_SG_ID] }); } },
  /** 第 34 步：获取图像尺寸 放到 反转图像 的正下方（真实放下）：左边 图像 圆点，右边三个圆点 宽度、高度、批处理大小 */
  'l5-getsize-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 34, 'GetImageSize', l5Pos('getSize'), { around: [L5_ID.invert, L5_SG_ID] });
    if (a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 获取图像尺寸 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, inv: ${N(L5_ID.invert)}, inn: ${S(`${a.id}-in-0`)}, w: ${S(`${a.id}-out-0`)}, h: ${S(`${a.id}-out-1`)}, b: ${S(`${a.id}-out-2`)} });`);
    console.log(`\n  获取图像尺寸（${a.id}）：${a.fin.outputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.inv.x, y: r.inv.y, w: r.inv.w, h: r.inv.h }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-getsize-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.w, '②', C.blue), pinNear(r.h, 0, '③', C.blue), pinNear(r.b, 0, '④', C.amber)]);
  } },
  /** 第 35 步：反转图像 右边的 图像 再拖一条，连到 获取图像尺寸 左边的 图像（真实拖动；反转图像 的 图像 接着 预览图像、获取图像尺寸 两处） */
  'l5-link-invert-getsize': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-invert-getsize', 35, `${L5_ID.invert}-out-0`, `${L5_ID.getSize}-in-0`, { outLinks: 2, extraIds: [L5_ID.canny] })).png; } },
  /** 第 36 步：把 获取图像尺寸 右边的 宽度 拖到 Anima T2T 左边接着线的 width 圆点上松手（顶掉 分辨率选择器 那条；核连线数不变、分辨率选择器 右边的 宽度 空了） */
  'l5-link-width': { fresh: true, viewport: VP, async run(page) {
    const { png, r } = await dragLinkL5(page, 'l5-link-width', 36, `${L5_ID.getSize}-out-0`, `${L5_SG_ID}-in-0`, { extraIds: [L5_RS_ID, L5_ID.invert] });
    const rs = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L5_RS_ID}').outputs.map((o) => (o.links || []).length).join()`);
    if (rs !== '0,1') throw new Error(`顶掉 width 之后 分辨率选择器 的两个输出接着 ${rs} 条线（应 0,1）`);
    return png;
  } },
  /** 第 37 步：把 高度 也拖到 Anima T2T 的 height 圆点上松手（顶掉）；分辨率选择器 右边的两个圆点都空着 */
  'l5-link-height': { fresh: true, viewport: VP, async run(page) {
    const { png } = await dragLinkL5(page, 'l5-link-height', 37, `${L5_ID.getSize}-out-1`, `${L5_SG_ID}-in-1`, { extraIds: [L5_RS_ID, L5_ID.invert] });
    const n = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L5_RS_ID}').outputs.map((o) => (o.links || []).length).join()`);
    if (n !== '0,0') throw new Error(`顶掉 height 之后 分辨率选择器 的输出还接着线：${n}`);
    return png;
  } },
  /** 第 38 步：反转图像 右边的 图像 再拖一条，连到 Anima T2T 左上角的 image 圆点（真实拖动；它的 图像 圆点上原来去 预览图像、获取图像尺寸 的两条线还在） */
  'l5-link-invert-image': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-invert-image', 38, `${L5_ID.invert}-out-0`, `${L5_SG_ID}-in-${SG_SLOT_IMAGE}`, { outLinks: 3, extraIds: [L5_ID.getSize, L5_RS_ID] })).png; } },
  /** 第 39 步：看一眼 Anima T2T 上的 text（不走真实路径）：text 框里还是模板 A 那句，text_1 还是负向模板（两栏框出） */
  'l5-prompt-unchanged': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await l5Focus(page, 38, [L5_SG_ID], `({ n: ${N(L5_SG_ID)}, text: ${W(L5_SG_ID, 'text')}, neg: ${W(L5_SG_ID, 'text_1')} })`, { pad: 50, minW: 900, minH: 700 });
    const v = await page.evaluate(`[window.__shot.widget(${L5_SG_ID}, 'text'), window.__shot.widget(${L5_SG_ID}, 'text_1')]`);
    if (!/^masterpiece, best quality, score_7/.test(v[0]) || !/^worst quality/.test(v[1])) throw new Error(`Anima T2T 的提示词不对：${JSON.stringify(v.map((s) => s.slice(0, 40)))}`);
    console.log(`\n  text「${v[0].slice(0, 50)}…」text_1「${v[1].slice(0, 30)}…」`);
    return shot(page, clip, 'l5-prompt-unchanged', [{ kind: 'box', x: r.text.row.x - 2, y: r.text.row.y - 2, w: r.text.row.w + 4, h: r.text.row.h + 4, color: C.green }, { kind: 'box', x: r.neg.row.x - 2, y: r.neg.row.y - 2, w: r.neg.row.w + 4, h: r.neg.row.h + 4, color: C.green }]);
  } },
  /** 第 40 步：把 保存图像 的前缀改成 Anima/L5_canny（真实输入） */
  'l5-prefix-canny': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL5(page, 'l5-prefix-canny', 40, L5_SAVE_ID, 'filename_prefix', PREFIX_CANNY, { extraIds: [L5_SG_ID] }); } },
  /** 第 40 步的整幅：Canny 路线接完（56% 的视图） */
  'l5-canvas-canny': { fresh: true, viewport: VP, async run(page) {
    const r = await l5Canvas(page, 40, `({ zoom: P.textRect(/^\\d+%$/), rs: ${N(L5_RS_ID)}, save: ${N(L5_SAVE_ID)}, neu: ${l5Nodes(CANNY_ROUTE.filter((i) => i !== L5_ID.compare))} })`);
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)} ${r.zoom?.text}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}；分辨率选择器 x ${r.rs.x.toFixed(0)}–${(r.rs.x + r.rs.w).toFixed(0)} y ${(r.rs.y).toFixed(0)}；保存图像 x ${r.save.x.toFixed(0)}`);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l5-canvas-canny', r.neu.map((n) => ({ kind: 'box', x: n.x - 3, y: n.y - 3, w: n.w + 6, h: n.h + 6, color: C.green })));
  } },
  /** 第 41 步：点「运行」（真实出图，先清缓存：Anima T2T 蓝框 + 顶上细进度条，约 30 秒）；产物 Anima/L5_canny_00001_ 对页尾 l5-canny-result 的原图逐字节比（只比不换）；
   *  跑完再加一个临时的 保存图像 从 反转图像 存一张控制图，对 figures-out/l5b/l5b-canny-control_00002_.png 逐字节比（只比不换）；另存 figures-out/l5-front/l5-running-canny/ */
  'l5-running-canny': { fresh: true, viewport: VP, async run(page) {
    return l5RunShot(page, 'l5-running-canny', 40, {
      minProgress: 0.15, free: true, extraIds: [L5_RS_ID, L5_SAVE_ID, L5_ID.loadImage, L5_ID.invert, L5_ID.preview], tag: 'l5-running-canny', shift: [0, 0],
      expect: (api, extra, check) => {
        const bad = [];
        const ap = api[`${L5_SG_ID}:${L5_IN_APPLY}`]?.inputs || {};
        if (ap.strength !== 1 || ap.start_percent !== 0 || ap.end_percent !== 1 || JSON.stringify(ap.image) !== JSON.stringify([String(L5_ID.invert), 0])) bad.push(`应用 Anima LLLite ${JSON.stringify(ap)}`);
        const pl = api[`${L5_SG_ID}:${L5_IN_PATCH}`]?.inputs || {};
        if (pl.name !== PATCH_ANY) bad.push(`加载模型补丁 ${JSON.stringify(pl)}`);
        // 子图副本在 API 里不是一个节点：提升的口解到内层节点上（46:30 空Latent图像 的 width / height ← 55，46:49 的 image ← 53）；steps / cfg 走 切换（46:41 / 46:42）
        const ks = api[`${L5_SG_ID}:${L5_IN_KS}`]?.inputs || {};
        if (apiSrc(api, `${L5_SG_ID}:${L5_IN_KS}`, 'model') !== `${L5_SG_ID}:${L5_IN_APPLY}` || ks.seed !== 42 || apiSrc(api, `${L5_SG_ID}:${L5_IN_KS}`, 'steps') !== `${L5_SG_ID}:41` || apiSrc(api, `${L5_SG_ID}:${L5_IN_KS}`, 'cfg') !== `${L5_SG_ID}:42` || ks.sampler_name !== 'euler' || ks.scheduler !== 'simple' || ks.denoise !== 1) bad.push(`K采样器 ${JSON.stringify(ks)}`);
        const lat = api[`${L5_SG_ID}:30`]?.inputs || {};
        if (JSON.stringify(lat.width) !== JSON.stringify([String(L5_ID.getSize), 0]) || JSON.stringify(lat.height) !== JSON.stringify([String(L5_ID.getSize), 1])) bad.push(`空Latent图像 的 width / height ${JSON.stringify([lat.width, lat.height])}`);
        const cn = api[String(L5_ID.canny)]?.inputs || {};
        if (cn.low_threshold !== 0.17 || cn.high_threshold !== 0.45) bad.push(`Canny ${JSON.stringify(cn)}`);
        if (api[String(L5_SAVE_ID)]?.inputs?.filename_prefix !== PREFIX_CANNY) bad.push('保存图像 的前缀不是 Anima/L5_canny');
        check(/^L5_canny_\d+_/, L5_REFS.cannyResult);
        return bad;
      },
      after: async () => {
        const c = await saveViaTempL5(page, 42, L5_ID.invert, 0, 'Anima/L5_cannycontrol', 'l5-canny-control-front');
        const cmp = samePixels(L5_REFS.cannyControl, c.local);
        if (cmp !== true) throw new Error(`控制图 ${c.file} 和参照 ${L5_REFS.cannyControl.replace(ROOT + '/', '')} 不逐字节相同（${cmp}）`);
        console.log(`\n  控制图 ${c.file} 与参照 ${L5_REFS.cannyControl.replace(ROOT + '/', '')} 逐字节相同（只比不换）`);
        return {};
      },
    });
  } },
  /** 第 43 步：在 保存图像 右边的空白处双击、输 ImageCompare：第一条 图像对比（框出）「通过滑块并排比较两张图像」 */
  'l5-search-compare': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-compare', 43, 'ImageCompare', /^图像对比/, l5Pos('compare'), { around: [L5_SAVE_ID, L5_SG_ID] }); } },
  /** 第 44 步：图像对比 放到 保存图像 的右边（真实放下）：400 × 350 的大节点，左边 image_a、image_b 两个圆点，右边没有输出口，里面写着「没有可以对比的图像」 */
  'l5-compare-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 44, 'ImageCompare', l5Pos('compare'), { around: [L5_SAVE_ID, L5_SG_ID] });
    if (a.fin.inputs.some((i) => i.includes('linked')) || a.fin.outputs.length !== 0) throw new Error(`刚加的 图像对比 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, save: ${N(L5_SAVE_ID)}, a: ${S(`${a.id}-in-0`)}, b: ${S(`${a.id}-in-1`)} })`);
    if (!/没有可以对比的图像/.test(a.fin.text)) throw new Error(`图像对比 里没写「没有可以对比的图像」：「${a.fin.text}」`);
    console.log(`\n  图像对比（${a.id}）：${a.fin.inputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.save.x - 10, y: r.save.y - 10, w: r.save.w + 10, h: r.save.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-compare-placed', [dotPin(r.a, '①', C.blue, 'left'), pinNear(r.b, 0, '②', C.blue, 'left')]);
  } },
  /** 第 45 步：反转图像 右边的 图像 再拖一条，连到 图像对比 左边的 image_a（真实拖动） */
  'l5-link-invert-compare': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-invert-compare', 45, `${L5_ID.invert}-out-0`, `${L5_ID.compare}-in-0`, { outLinks: 4, extraIds: [L5_SAVE_ID, L5_SG_ID] })).png; } },
  /** 第 46 步：Anima T2T 右边的 图像 再拖一条，连到 图像对比 左边的 image_b（真实拖动；保存图像 那条不受影响） */
  'l5-link-t2t-compare': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-t2t-compare', 46, `${L5_SG_ID}-out-0`, `${L5_ID.compare}-in-1`, { outLinks: 2, extraIds: [L5_SAVE_ID] })).png; } },
  /** 第 47 步：再点一次「运行」（真实出图，不清缓存：全部走缓存、几秒就完，× 多半来不及变红）；产物没有新文件，history 里 图像对比 多出 a / b 两张临时图 */
  'l5-running-compare': { fresh: true, viewport: VP, async run(page) {
    return l5RunShot(page, 'l5-running-compare', 46, { fast: true, extraIds: [L5_SAVE_ID, L5_ID.compare], expect: (api) => {
      const bad = [];
      const cmp = api[String(L5_ID.compare)]?.inputs || {};
      // Anima T2T 的 图像 口在 API 里是内层的 VAE解码（46:32）
      if (JSON.stringify(cmp.image_a) !== JSON.stringify([String(L5_ID.invert), 0]) || apiSrc(api, L5_ID.compare, 'image_b') !== `${L5_SG_ID}:32`) bad.push(`图像对比 ${JSON.stringify(cmp)}`);
      return bad;
    } });
  } },
  /** 第 48 步：鼠标放到 图像对比 的图上左右挪（真实鼠标移动，竖线跟到鼠标下）：先让它真出一次图（接上两路输入后的那次运行，走缓存、几秒） */
  'l5-compare-canny': { fresh: true, viewport: VP, async run(page) {
    await assertQueueEmpty();
    await stage(page, l5Stage(47), l5Tab);
    await settle(page, VP[0] - 150, VP[1] - 80);
    const run = await clickRun(page);
    await waitHistory(run.before, 5 * 60 * 1000);
    l5Products.push('(l5-compare-canny：全缓存，没有新产物)');
    await hideOverlays(page, 1500);
    return compareHoverL5(page, 'l5-compare-canny');
  } },
  /** 第 49 步：在 加载图像 下面那块空白处双击、点搜索框顶上的「蓝图」页签（真实点击）：页签换成「蓝图」（框出），下面列着分组 */
  'l5-search-blueprint-tab': { fresh: true, viewport: VP, async run(page) { return searchBlueprintL5(page, 'l5-search-blueprint-tab', 49, 'tab', { dropPos: l5Pos('blueprint'), around: [L5_ID.loadImage, L5_RS_ID] }); } },
  /** 第 50 步：输入 Depth Anything（真实输入）：两条带 Blueprint 角标的，Image Depth Estimation (Depth Anything 3)（框出）和 Video Depth Estimation (Depth Anything 3) */
  'l5-search-da3': { fresh: true, viewport: VP, async run(page) { return searchBlueprintL5(page, 'l5-search-da3', 50, 'rows', { dropPos: l5Pos('blueprint'), around: [L5_ID.loadImage, L5_RS_ID] }); } },
  /** 第 51 步：点 Image 那一条，400 × 360 的方块跟着鼠标走，放到 加载图像 的下面、分辨率选择器 的左边（真实放下）：左边 image 圆点，右边 IMAGE 圆点，中间六栏，底部「进入子图」 */
  'l5-blueprint-added': { fresh: true, viewport: VP, async run(page) {
    const a = await addBlueprintL5(page, 51, l5Pos('blueprint'), { around: [L5_ID.loadImage, L5_RS_ID] });
    const want = { resolution: 504, resize_method: 'upper_bound_resize', output: 'depth', 'output.normalization': 'v2_style', 'output.apply_sky_clip': false, model_name: 'depth_anything_3_mono_large.safetensors' };
    const bad = Object.entries(want).filter(([k, v]) => a.fin.value[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(a.fin.value[k])}（应 ${v}）`);
    if (bad.length || a.fin.sgNodes.join() !== 'DA3Render,DA3Inference,LoadDA3Model') throw new Error(`蓝图实例的控件不对：${bad.join('；')}；内层 ${a.fin.sgNodes.join(',')}`);
    const r = await rects(page, `({ n: ${N(a.id)}, load: ${N(L5_ID.loadImage)}, rs: ${N(L5_RS_ID)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  蓝图实例（${a.id}）${a.fin.size.join('×')}：${a.fin.inputs.join(' | ')}；预览图像 #2 的位置 ${JSON.stringify(l5Pos('preview2'))}`);
    return shot(page, l4lCrop(union(r.n, { x: r.load.x - 10, y: r.load.y - 10, w: r.load.w + 10, h: r.load.h + 10 }), { pad: 60, minW: 1000, minH: 800 }, VP), 'l5-blueprint-added', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue)]);
  } },
  /** 第 52 步：加载图像 右边的 图像 再拖一条，连到蓝图左边的 image（真实拖动） */
  'l5-link-loadimage-da3': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-loadimage-da3', 52, `${L5_ID.loadImage}-out-0`, `${BP_ID}-in-0`, { outLinks: 2 })).png; } },
  /** 第 53 步：在蓝图下面的空白处双击、输 PreviewImage：第一条 预览图像（框出），和第一个 预览图像 是同一个节点 */
  'l5-search-preview-2': { fresh: true, viewport: VP, async run(page) { return searchShotL5(page, 'l5-search-preview-2', 53, 'PreviewImage', /^预览图像/, l5Pos('preview2'), { around: [BP_ID], rows: [[1, /预览遮罩/], [2, /图像发送器/]] }); } },
  /** 第 54 步：第二个 预览图像 放到蓝图的正下方（真实放下）：左边 图像 圆点，右边 images 圆点，里面空着 */
  'l5-preview-2-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 54, 'PreviewImage', l5Pos('preview2'), { around: [BP_ID] });
    if (a.fin.inputs[0].includes('linked')) throw new Error(`刚加的 预览图像 已经接着线：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, bp: ${N(BP_ID)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  预览图像 #2（${a.id}）：${a.fin.outputs.join(' | ')}`);
    return shot(page, l4lCrop(union({ x: r.bp.x, y: r.bp.y + r.bp.h - 80, w: r.bp.w, h: 80 }, r.n), { pad: 70, minW: 1000, minH: 500 }, VP), 'l5-preview-2-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue)]);
  } },
  /** 第 55 步：蓝图右边的 IMAGE 连到 预览图像 左边的 图像（真实拖动） */
  'l5-link-da3-preview': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-da3-preview', 55, `${BP_ID}-out-0`, `${L5_ID.preview2}-in-0`)).png; } },
  /** 第 56 步：先在空白处点一下取消选中蓝图，再把蓝图右边的 IMAGE 拖到 Anima T2T 左上角接着线的 image 圆点上松手（顶掉 反转图像 那条；真实拖动） */
  'l5-link-da3-image': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l5Stage(55), l5Tab); await setView(page, L5_VIEW); await page.call('nextFrame');
    const sc = await spanScaleG(page, [BP_ID, L5_SG_ID, L5_RS_ID], VP);
    await centerOnG(page, [BP_ID, L5_SG_ID, L5_RS_ID], { scale: sc, vw: VP, shift: [0, 60] });
    await clickBlank(page, 300, 200);
    await blurWidget(page);
    await dragLinkG(page, `${BP_ID}-out-0`, `${L5_SG_ID}-in-${SG_SLOT_IMAGE}`, { outLinks: 2 });
    await page.parkMouse(Math.round(VP[0] / 2), VP[1] - 60); await page.call('nextFrame');
    const r = await rects(page, `{ a: ${N(BP_ID)}, b: ${N(L5_SG_ID)}, rs: ${N(L5_RS_ID)}, out: ${S(`${BP_ID}-out-0`)}, inn: ${S(`${L5_SG_ID}-in-${SG_SLOT_IMAGE}`)} }`);
    const color = await page.call('slotColor', `${BP_ID}-out-0`) || C.blue;
    return shot(page, l4lCrop(union(...flatten(r)), { pad: 90, minW: 1000, minH: 600 }, VP), 'l5-link-da3-image', r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')]);
  } },
  /** 第 57 步：点 Anima T2T 底部的「进入子图」（第二次，真实点击）：面包屑 L5 / Anima T2T 又出来了，应用 Anima LLLite 和 加载模型补丁 还在 切换 旁边 */
  'l5-inside-again': { fresh: true, viewport: VP, async run(page) {
    await l5View(page, 56);
    const s = await enterSubgraphL5(page);
    if (s.nodesN !== 19) throw new Error(`第二次进子图应该是 19 个内层节点：${s.nodesN}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-inside-again', [{ kind: 'box', x: s.patch.x - 4, y: s.patch.y - 4, w: s.patch.w + 8, h: s.patch.h + 8, color: C.green }, { kind: 'box', x: s.apply.x - 4, y: s.apply.y - 4, w: s.apply.w + 8, h: s.apply.h + 8, color: C.green }]);
  } },
  /** 第 58 步：点 加载模型补丁 的 名称 下拉，鼠标停在 anima-lllite-depth-1.safetensors 上（框出）；列表里三项 */
  'l5-patch-depth': { fresh: true, viewport: VP, async run(page) {
    const r = await selectComboInL5(page, 58, PATCH_DEPTH, { hoverShot: 'l5-patch-depth' });
    return r.png;
  } },
  /** 第 59 步：点面包屑上的 L5 回到外面（真实点击）：Anima T2T 左上角的 image 圆点接着从蓝图来的线 */
  'l5-back-outside-depth': { fresh: true, viewport: VP, async run(page) {
    await l5InsideView(page, 58);
    const r = await l5BackOutside(page, { strength: true });
    const bp = await rects(page, `({ bp: ${N(BP_ID)}, dot: ${S(`${L5_SG_ID}-in-${SG_SLOT_IMAGE}`)} })`);
    return shot(page, l4lCrop(union(r.sg, { x: bp.bp.x, y: bp.bp.y, w: bp.bp.w, h: bp.bp.h }), { pad: 60, minW: 1000, minH: 700 }, VP), 'l5-back-outside-depth', [{ kind: 'box', x: r.imageDot.x - 8, y: r.imageDot.y - 8, w: r.imageDot.w + 16, h: r.imageDot.h + 16, color: C.green }]);
  } },
  /** 第 60 步：把蓝图右边的 IMAGE 再拖一条，拖到 图像对比 左边接着线的 image_a 上松手（顶掉 反转图像 那条；真实拖动） */
  'l5-link-da3-compare': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-da3-compare', 60, `${BP_ID}-out-0`, `${L5_ID.compare}-in-0`, { outLinks: 3, extraIds: [L5_SAVE_ID, L5_SG_ID] })).png; } },
  /** 第 61 步：把 保存图像 的前缀改成 Anima/L5_depth（真实输入） */
  'l5-prefix-depth': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL5(page, 'l5-prefix-depth', 61, L5_SAVE_ID, 'filename_prefix', PREFIX_DEPTH, { extraIds: [L5_SG_ID, L5_ID.compare] }); } },
  /** 第 61 步的整幅：深度路线接完 */
  'l5-canvas-depth': { fresh: true, viewport: VP, async run(page) {
    const r = await l5Canvas(page, 61, `({ zoom: P.textRect(/^\\d+%$/), save: ${N(L5_SAVE_ID)}, neu: ${l5Nodes([...DEPTH_ROUTE, L5_ID.compare])} })`);
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)} ${r.zoom?.text}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l5-canvas-depth', r.neu.map((n) => ({ kind: 'box', x: n.x - 3, y: n.y - 3, w: n.w + 6, h: n.h + 6, color: C.green })));
  } },
  /** 第 62 步：点「运行」（真实出图，不清缓存：深度估计不到一秒、采样约 30 秒，进度条在 Anima T2T 上）；产物 Anima/L5_depth_00001_ 对起草时 API 直出的 probe30/depth-result 逐字节比 → l5-depth-result；
   *  跑完再加一个临时的 保存图像 从蓝图的 IMAGE 存一张深度图（走缓存、几秒），对 probe30/depth-control 逐字节比 → l5-depth-control */
  'l5-running-depth': { fresh: true, viewport: VP, async run(page) {
    return l5RunShot(page, 'l5-running-depth', 61, {
      minProgress: 0.15, extraIds: [L5_SAVE_ID, BP_ID, L5_ID.preview2, L5_ID.compare], tag: 'l5-running-depth',
      expect: (api, extra, check) => {
        const bad = [];
        const pl = api[`${L5_SG_ID}:${L5_IN_PATCH}`]?.inputs || {};
        if (pl.name !== PATCH_DEPTH) bad.push(`加载模型补丁 ${JSON.stringify(pl)}`);
        const ap = api[`${L5_SG_ID}:${L5_IN_APPLY}`]?.inputs || {};
        if (ap.strength !== 1 || ap.start_percent !== 0 || ap.end_percent !== 1 || apiSrc(api, `${L5_SG_ID}:${L5_IN_APPLY}`, 'model_patch') !== `${L5_SG_ID}:${L5_IN_PATCH}`) bad.push(`应用 Anima LLLite ${JSON.stringify(ap)}`);
        if (api[`${BP_ID}:88`]?.class_type !== 'LoadDA3Model' || api[`${BP_ID}:87`]?.class_type !== 'DA3Inference' || api[`${BP_ID}:86`]?.class_type !== 'DA3Render') bad.push(`蓝图的内层节点不在 prompt 里：${JSON.stringify(Object.keys(api).filter((k) => k.startsWith(`${BP_ID}:`)))}`);
        if (JSON.stringify(ap.image) !== JSON.stringify([`${BP_ID}:86`, 0])) bad.push(`应用 Anima LLLite 的 image ${JSON.stringify(ap.image)}（应来自 90:86 DA3Render）`);
        const cmp = api[String(L5_ID.compare)]?.inputs || {};
        if (apiSrc(api, L5_ID.compare, 'image_a') !== `${BP_ID}:86`) bad.push(`图像对比 ${JSON.stringify(cmp)}`);
        if (api[String(L5_SAVE_ID)]?.inputs?.filename_prefix !== PREFIX_DEPTH) bad.push('保存图像 的前缀不是 Anima/L5_depth');
        check(/^L5_depth_\d+_/, L5_REFS.depthResult);
        return bad;
      },
      after: async ({ extra, api }) => {
        const hit = Object.entries(extra).find(([n]) => /^L5_depth_\d+_/.test(n));
        saveResult('l5-depth-result', hit[1].buf, hit[1].texts);
        const c = await saveViaTempL5(page, 63, BP_ID, 0, 'Anima/L5_depthmap', 'l5-depth-control');
        const cmp = samePixels(L5_REFS.depthControl, c.local);
        if (cmp !== true) throw new Error(`深度图 ${c.file} 和参照 ${L5_REFS.depthControl.replace(ROOT + '/', '')} 不逐字节相同（${cmp}）`);
        console.log(`\n  深度图 ${c.file} 与起草时 API 直出的 ${L5_REFS.depthControl.replace(ROOT + '/', '')} 逐字节相同`);
        return {};
      },
    });
  } },
  /** 第 64 步：把 反转图像 右边的 图像 拖回 Anima T2T 的 image 圆点上松手（顶掉蓝图那条；真实拖动） */
  'l5-link-invert-image-back': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL5(page, 'l5-link-invert-image-back', 64, `${L5_ID.invert}-out-0`, `${L5_SG_ID}-in-${SG_SLOT_IMAGE}`, { outLinks: 3, extraIds: [BP_ID, L5_RS_ID] })).png; } },
  /** 第 65 步：点「进入子图」（第三次，真实点击）：还是那 19 个节点，面包屑 L5 / Anima T2T */
  'l5-inside-third': { fresh: true, viewport: VP, async run(page) {
    await l5View(page, 64);
    const s = await enterSubgraphL5(page);
    if (s.nodesN !== 19) throw new Error(`第三次进子图应该是 19 个内层节点：${s.nodesN}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l5-inside-third', [{ kind: 'box', x: s.patch.x - 4, y: s.patch.y - 4, w: s.patch.w + 8, h: s.patch.h + 8, color: C.green }]);
  } },
  /** 第 66 步：加载模型补丁 的 名称 换回 anima-lllite-any-test-like-v2.safetensors（真实点选；选完的样子，框出） */
  'l5-patch-back': { fresh: true, viewport: VP, async run(page) {
    const s = await l5InsideView(page, 65, { ids: [L5_IN_PATCH, L5_IN_SWITCH], scale: 1 });
    await selectComboInL5(page, 66, PATCH_ANY);
    const r = await rects(page, `({ n: ${N(L5_IN_PATCH)}, name: ${W(L5_IN_PATCH, 'name')}, value: app.extensionManager.workflow.activeSubgraph._nodes.find((n) => String(n.id) === '${L5_IN_PATCH}').widgets.find((w) => w.name === 'name')?.value })`);
    if (r.value !== PATCH_ANY) throw new Error(`名称 换回之后是 ${r.value}`);
    console.log(`\n  名称 换回 ${r.value}`);
    return shot(page, insideClip(s, r.n, { pad: 60, minW: 900, minH: 500 }, VP), 'l5-patch-back', [...rowPin(r.name, '①', C.green)]);
  } },
  /** 第 67 步：点面包屑上的 L5 回到外面（真实点击），准备扫描 */
  'l5-back-outside-scan': { fresh: true, viewport: VP, async run(page) {
    await l5InsideView(page, 66);
    const r = await l5BackOutside(page, { strength: true });
    const inv = await rects(page, `({ inv: ${N(L5_ID.invert)} })`);
    return shot(page, l4lCrop(union(r.sg, r.rs, inv.inv), { pad: 60, minW: 1000, minH: 700 }, VP), 'l5-back-outside-scan', [{ kind: 'box', x: r.imageDot.x - 8, y: r.imageDot.y - 8, w: r.imageDot.w + 16, h: r.imageDot.h + 16, color: C.green }, { kind: 'box', x: r.strengthRow.row.x - 2, y: r.strengthRow.row.y - 2, w: r.strengthRow.row.w + 4, h: r.strengthRow.row.h + 4, color: C.green }]);
  } },
  /** 第 68 步：实验记录本「生成扫描」其它变量 0.8 / 1.0 / 1.2 生成的三行（先补上 03-04 / 03-05 的记录） */
  'l5-lab-log-strength': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL5(page, 68);
    return captureLab(page, 'l5-lab-log-strength');
  } },
  /** 第 69 步：在 分辨率选择器 下面双击、输 PrimitiveFloat、放下，值 填 0.8（真实搜索框 + 真实输入）：值 一栏 0.8（框出），右边一个圆点 */
  'l5-float-08': { fresh: true, viewport: VP, async run(page) { return floatValueShotL5(page, 'l5-float-08', 69, 'float08', '0.8', []); } },
  /** 第 70 步：正下方第二个 浮点数，值 填 1.0 */
  'l5-float-10': { fresh: true, viewport: VP, async run(page) { return floatValueShotL5(page, 'l5-float-10', 70, 'float10', '1.0', ['float08']); } },
  /** 第 71 步：再往下第三个 浮点数，值 填 1.2；三个 上下排成一列 */
  'l5-float-12': { fresh: true, viewport: VP, async run(page) { return floatValueShotL5(page, 'l5-float-12', 71, 'float12', '1.2', ['float08', 'float10']); } },
  /** 第 72 步：在三个 浮点数 右边的空白处双击、输 CreateList、放到中间那个 浮点数 右边（真实搜索框）：左边两个空圆点 input0、input1，右边一个圆点写着「列表」 */
  'l5-list-added': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL5(page, 72, 'CreateList', l5Pos('list'), { around: [L5_ID.float08, L5_ID.float10, L5_ID.float12] });
    if (a.fin.inputs.length !== 2 || a.fin.inputs.some((i) => i.includes('linked'))) throw new Error(`刚加的 创建列表 应该两个空口：${JSON.stringify(a.fin.inputs)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, f: ${l5Nodes([L5_ID.float08, L5_ID.float10, L5_ID.float12])}, in0: ${S(`${a.id}-in-0`)}, in1: ${S(`${a.id}-in-1`)}, out: ${S(`${a.id}-out-0`)} });`);
    console.log(`\n  创建列表（${a.id}）：${a.fin.inputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, ...r.f), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-list-added', [dotPin(r.in0, '①', C.blue, 'left'), pinNear(r.in1, 0, '②', C.blue, 'left'), dotPin(r.out, '③', C.pink)]);
  } },
  /** 第 73 步：0.8 那个 浮点数 右边的圆点拖到 创建列表 的 input0 上松手（真实拖动；创建列表 还是两个口） */
  'l5-link-08-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL5(page, 'l5-link-08-list', 73, L5_ID.float08, 0, 2); } },
  /** 第 74 步：1.0 的圆点拖到 input1 上松手；下面多出第三个口 input2 */
  'l5-link-10-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL5(page, 'l5-link-10-list', 74, L5_ID.float10, 1, 3); } },
  /** 第 75 步：1.2 的圆点拖到 input2 上松手；下面多出一个空口 input3 */
  'l5-link-12-list': { fresh: true, viewport: VP, async run(page) { return listLinkShotL5(page, 'l5-link-12-list', 75, L5_ID.float12, 2, 4); } },
  /** 第 76 步：创建列表 右边的 列表 圆点拖到 Anima T2T 最下面 strength 那一行左边的圆点上松手（真实拖动）：strength 的数字框没了，一条线从 创建列表 过来 */
  'l5-link-list-strength': { fresh: true, viewport: VP, async run(page) {
    const { png, r } = await dragLinkL5(page, 'l5-link-list-strength', 76, `${L5_ID.list}-out-0`, `${L5_SG_ID}-in-${SG_SLOT_STRENGTH}`, { extraIds: [L5_ID.float10, L5_RS_ID], pins: false });
    const st = await rects(page, `({ out: ${S(`${L5_ID.list}-out-0`)}, inn: ${S(`${L5_SG_ID}-in-${SG_SLOT_STRENGTH}`)}, widget: document.querySelector('[data-node-id="${L5_SG_ID}"] [data-widget-name="strength"] input') != null, text: (P.nodeEl(${L5_SG_ID})?.innerText || '').replace(/\\s+/g, ' ').slice(-120) })`);
    if (st.widget) throw new Error(`接上列表之后 Anima T2T 的 strength 数字框还在：「${st.text}」`);
    console.log(`\n  接上列表之后 Anima T2T 末尾的文字「${st.text}」`);
    return shot(page, l4lCrop(union(r.a, r.b, { x: r.b.x - 20, y: r.b.y + r.b.h - 60, w: 20, h: 60 }), { pad: 90, minW: 1000, minH: 600 }, VP), 'l5-link-list-strength', [dotPin(st.out, '①', C.pink), dotPin(st.inn, '②', C.pink, 'left')]);
  } },
  /** 第 77 步：把 保存图像 的前缀改成 Anima/L5_strength（真实输入） */
  'l5-prefix-strength': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL5(page, 'l5-prefix-strength', 77, L5_SAVE_ID, 'filename_prefix', PREFIX_STRENGTH, { extraIds: [L5_SG_ID, L5_ID.compare] }); } },
  /** 第 77 步的整幅：扫描接完 */
  'l5-canvas-scan': { fresh: true, viewport: VP, async run(page) {
    const r = await l5Canvas(page, 77, `({ zoom: P.textRect(/^\\d+%$/), neu: ${l5Nodes(SCAN)} })`);
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)} ${r.zoom?.text}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l5-canvas-scan', r.neu.map((n) => ({ kind: 'box', x: n.x - 3, y: n.y - 3, w: n.w + 6, h: n.h + 6, color: C.green })));
  } },
  /** 第 78 步：点「运行」（真实出图，不清缓存：一次出三张，约一分半，进度条在 Anima T2T 上）；产物 Anima/L5_strength_00001–3_：1.0 那张和 Canny 那张逐字节相同；
   *  三张缩 512 拼成 l5-strength（figures-out/l5-strength-scan/，替换页尾 11-28 的旧版）；另存 figures-out/l5-front/l5-running-scan/ */
  'l5-running-scan': { fresh: true, viewport: VP, async run(page) {
    return l5RunShot(page, 'l5-running-scan', 77, {
      minProgress: 0.05, extraIds: [L5_SAVE_ID, L5_ID.list, L5_RS_ID], tag: 'l5-running-scan',
      expect: (api, extra, check) => {
        const bad = [];
        const ap = api[`${L5_SG_ID}:${L5_IN_APPLY}`]?.inputs || {};
        if (JSON.stringify(ap.strength) !== JSON.stringify([String(L5_ID.list), 0]) || ap.start_percent !== 0 || ap.end_percent !== 1 || JSON.stringify(ap.image) !== JSON.stringify([String(L5_ID.invert), 0])) bad.push(`应用 Anima LLLite ${JSON.stringify(ap)}`);
        const pl = api[`${L5_SG_ID}:${L5_IN_PATCH}`]?.inputs || {};
        if (pl.name !== PATCH_ANY) bad.push(`加载模型补丁 ${JSON.stringify(pl)}`);
        const lat = api[`${L5_SG_ID}:30`]?.inputs || {};
        if (JSON.stringify(lat.width) !== JSON.stringify([String(L5_ID.getSize), 0])) bad.push(`空Latent图像 ${JSON.stringify(lat)}`);
        const vals = [L5_ID.float08, L5_ID.float10, L5_ID.float12].map((i) => api[String(i)]?.inputs?.value);
        if (JSON.stringify(vals) !== JSON.stringify([0.8, 1, 1.2])) bad.push(`三个 浮点数 ${JSON.stringify(vals)}`);
        if (api[String(L5_SAVE_ID)]?.inputs?.filename_prefix !== PREFIX_STRENGTH) bad.push('保存图像 的前缀不是 Anima/L5_strength');
        const files = Object.keys(extra).filter((n) => /^L5_strength_\d+_/.test(n)).sort();
        if (files.length !== 3) bad.push(`扫描应该出三张，产物 ${JSON.stringify(Object.keys(extra))}`);
        return bad;
      },
      after: async ({ extra, api, texts }) => {
        const files = Object.entries(extra).filter(([n]) => /^L5_strength_\d+_/.test(n)).sort((a, b) => a[0].localeCompare(b[0]));
        if (files.length !== 3) throw new Error(`扫描出的是 ${files.map((f) => f[0]).join(', ')}，不是三张`);
        // 学习者的顺序：保存图像 按 0.8 / 1.0 / 1.2 出（列表的顺序）；核 1.0 那张 = Canny 那张（l5-running-canny 的产物或页尾参照）
        const canny = join(L5_FRONT_DIR, 'l5-running-canny', 'L5_canny_00001_.png');
        const ref = existsSync(canny) ? canny : L5_REFS.cannyResult;
        const mid = files[1][1];
        const cmp = samePixels(ref, join(OUTPUT_DIR, 'Anima', files[1][0]));
        if (cmp !== true) throw new Error(`扫描的第二张（1.0）${files[1][0]} 和 Canny 那张 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${cmp}）`);
        console.log(`\n  扫描的第二张（1.0）${files[1][0]} 与 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
        await l5StrengthGrid(files.map((f) => ({ buf: f[1].buf, texts: f[1].texts })));
        return {};
      },
    });
  } },
  /** 页尾 l5-strength 的重出（作者 2026-12-06 定）：学习者照课文扫描出的三张（figures-out/l5-front/l5-running-scan/，l5-running-scan 的产物）各缩 512 拼一张，替换 11-28 的旧版；
   *  存 figures-out/l5-strength-scan/（prepare-site.mjs 的 MAP 按目录登记；figures.py 的 fig_l5 不再自己出这张） */
  'l5-strength': { viewport: [1600, 1000], async run() {
    const dir = join(L5_FRONT_DIR, 'l5-running-scan');
    const files = [1, 2, 3].map((k) => join(dir, `L5_strength_0000${k}_.png`));
    for (const f of files) if (!existsSync(f)) throw new Error(`${f.replace(ROOT + '/', '')} 不在：先按顺序拍 l5-running-scan`);
    return l5StrengthGrid(files);
  } },
  /** 第 80 步：实验记录本：strength 三行的 结论 一列写上了 松 / 贴 / 线稿感 */
  'l5-lab-log-conclusion': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL5(page, 80);
    return captureLab(page, 'l5-lab-log-conclusion');
  } },
  /** 第 81 步：按住 Anima T2T 最下面 strength 那一行左边的圆点拖到空白处松手，弹出搜索框，按 Esc 关掉（真实拖动 + 真按键）：数字框回来了，显示 1.00 */
  'l5-unplug-list': { fresh: true, viewport: VP, async run(page) {
    await l5View(page, 76, [L5_SG_ID, L5_ID.list], { scale: 1, shift: [120, -60] });
    const linksBefore = await page.evaluate(`app.graph.links.size`);
    const blank = await settleBlankPoint(page, [[700, 1500], [600, 1600], [400, 1500], [700, 1300], [250, 1250], [1450, 1650]].map(([gx, gy]) => ({ g: [gx, gy] })));
    const u = await unplugDrag(page, L5_SG_ID, SG_SLOT_STRENGTH, blank);
    await page.parkMouse(u.search.x + 40, u.search.y + u.search.h - 30);
    await page.call('nextFrame');
    await escapeSearch(page, { linksBefore, nodeId: L5_SG_ID, inputSlot: SG_SLOT_STRENGTH });
    await page.call('nextFrame'); await sleep(400);
    const r = await rects(page, `({ n: ${N(L5_SG_ID)}, row: ${W(L5_SG_ID, 'strength')}, dot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-${SG_SLOT_STRENGTH}'), list: ${N(L5_ID.list)}, shown: document.querySelector('[data-node-id="${L5_SG_ID}"] [data-widget-name="strength"] input')?.value, strength: window.__shot.widget(${L5_SG_ID}, 'strength'), text: (P.nodeEl(${L5_SG_ID})?.innerText || '').replace(/\\s+/g, ' ').slice(-60) })`);
    if (!r.row?.ctrl || r.shown !== '1.00') throw new Error(`拔掉之后 strength 的数字框没回来 / 不是 1.00：框里 ${JSON.stringify(r.shown)}，模型 ${JSON.stringify(r.strength)}，「${r.text}」`);
    console.log(`\n  拔掉列表：strength 数字框回来显示 ${r.shown}（模型 ${JSON.stringify(r.strength)}）；连线 ${linksBefore} → ${await page.evaluate('app.graph.links.size')}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, l4lCrop(union(r.n, r.list), { pad: 70, minW: 1000, minH: 600 }, VP), 'l5-unplug-list', [...rowPin(r.row, '①', C.green)]);
  } },
  /** 第 82 步：把 保存图像 的前缀改回 Anima/L5_canny（真实输入） */
  'l5-prefix-back': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL5(page, 'l5-prefix-back', 82, L5_SAVE_ID, 'filename_prefix', PREFIX_CANNY, { extraIds: [L5_SG_ID, L5_ID.compare] }); } },
  /** 第 83 步：实验记录本：第二次「生成扫描」加的三行（下一个实验 ID），目的 结构控制，文件名或目录 Anima/L5_canny ~ L5_strength */
  'l5-lab-log-rows': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL5(page, 83);
    return captureLab(page, 'l5-lab-log-rows');
  } },
  /** 第 84 步：点「+ 今日基线」，照着改：模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 写 LLLite 那一句 */
  'l5-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL5(page, 84);
    return captureLab(page, 'l5-baseline');
  } },
  // ======================= 04-02 的步骤图（l6-*，2026-12-07；各步的工作流状态在 l6-stage.mjs；辅助函数在下面「04-02 步骤图的辅助函数」）=======================
  /** 第 1 步：点侧栏「工作流」，再点列表里的 L5（真实路径）：04-01 存下时的视图 56%，「工作流」面板和右侧面板都开着；面板里 L5 那一行框出 */
  'l6-canvas-opened': { fresh: true, viewport: VP, before: installL6, after: removeL6, async run(page) {
    const r = await openL5PanelL6(page);
    console.log(`\n  标签页：${r.tabs.join(' | ')}；视图 ${r.ds.scale.toFixed(3)} offset ${r.ds.offset.map((v) => v.toFixed(1)).join(', ')}（${r.zoom?.text}）；Anima T2T x ${r.sg.x.toFixed(0)}–${(r.sg.x + r.sg.w).toFixed(0)} y ${r.sg.y.toFixed(0)}–${(r.sg.y + r.sg.h).toFixed(0)}；加载图像 x ${r.load.x.toFixed(0)}–${(r.load.x + r.load.w).toFixed(0)}；面板右缘 ${(r.panel.x + r.panel.w).toFixed(0)}；节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: Math.min(VP[1], Math.ceil(r.all.y + r.all.h + 80)) }, 'l6-canvas-opened', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
    ]);
  } },
  /** 第 2 步：点「工作流」面板右上角的 ×（真实点击）：面板收起，画布从左边图标栏旁边开始，节点整个露出来 */
  'l6-panel-closed': { fresh: true, viewport: VP, before: installL6, after: removeL6, async run(page) {
    const { s2 } = await l6Steps1to3(page, 2);
    console.log(`\n  收面板后：加载图像 x ${s2.load.x.toFixed(0)}，Anima T2T x ${s2.sg.x.toFixed(0)}–${(s2.sg.x + s2.sg.w).toFixed(0)}；视图 ${s2.ds.scale.toFixed(3)}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-panel-closed', []);
  } },
  /** 第 3 步：在 L5 的标签页上点右键「另存为」、输 L6 回车（真实的另存为，写 workflows/L6.json，after 钩子删）：多出叫 L6 的标签页（框出），L5 的还在 */
  'l6-tab-l6': { fresh: true, viewport: VP, before: installL6, after: removeL6, async run(page) {
    const { saved } = await l6Steps1to3(page, 3);
    console.log(`\n  标签页：${saved.tabs.join(' | ')}；视图 ${saved.ds.scale.toFixed(3)}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-tab-l6', [
      { kind: 'box', x: saved.t6.x - 4, y: -1, w: saved.t6.w + 8, h: 40, color: C.green },
      { kind: 'box', x: saved.t5.x - 4, y: -1, w: saved.t5.w + 8, h: 40, color: C.blue },
    ]);
  } },
  /** 第 4 步：按住 Ctrl 从 Canny边缘检测 左上方的空白处拖到 获取图像尺寸 的右下角（真实框选，范围照 33 核的）：四个带白边、虚线框、选区工具栏，右侧面板「选中了 4 个节点」 */
  'l6-box-select': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 3, null, { panel: true });
    const { after } = await boxSelectL6(page, { x: 596, y: 296 }, { x: 1095, y: 455 }, ROW_DELETED);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-box-select', [
      pin(596, 296, '①', C.amber), pin(1095, 455, '②', C.amber),
      ...(after.title ? [{ kind: 'box', x: after.title.el.x - 4, y: after.title.el.y - 4, w: after.title.el.w + 8, h: after.title.el.h + 8, color: C.green }] : []),
    ]);
  } },
  /** 第 5 步：按 Delete（真按键）：那一排四个没了；Anima T2T 的 width / height 圆点空着、image 的线换成从 加载图像 直接来 */
  'l6-row-deleted': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 3, null, { panel: true });
    await boxSelectL6(page, { x: 596, y: 296 }, { x: 1095, y: 455 }, ROW_DELETED);
    await deleteSelectionL6(page, [46, 47, 48, 51, 56, 90, 91, 92, 93, 94, 95]);
    const r = await rects(page, `(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); const from = (k) => { const l = n.inputs[k].link; return l == null ? null : String(app.graph.links.get(l).origin_id); }; return { sg: ${N(L6_SG_ID)}, load: ${N(LOAD_ID)}, w: ${S(`${L6_SG_ID}-in-0`)}, h: ${S(`${L6_SG_ID}-in-1`)}, image: ${S(`${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}`)}, imageFrom: from(${L6_SLOT_IMAGE_IN}), widthFrom: from(0), heightFrom: from(1), text: (P.nodeEl(${L6_SG_ID})?.innerText || '').replace(/\\s+/g, ' ').slice(0, 120) }; })()`);
    if (r.imageFrom !== String(LOAD_ID) || r.widthFrom != null || r.heightFrom != null || !r.w || !r.h || !r.image) throw new Error(`删完上面一排之后 Anima T2T 的口不对：${JSON.stringify(r)}`);
    console.log(`\n  删完：image 来自 ${r.imageFrom}，width / height 来自 ${r.widthFrom} / ${r.heightFrom}；节点开头「${r.text}」`);
    // 近景放大到 90%（56% 下圆点只有几像素，编号压不住）
    await centerOnG(page, [LOAD_ID, L6_SG_ID], { scale: 0.9, vw: VP, shift: [0, -40] }); await page.call('nextFrame');
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    const q = await rects(page, `({ load: ${N(LOAD_ID)}, sg: ${N(L6_SG_ID)}, w: ${S(`${L6_SG_ID}-in-0`)}, h: ${S(`${L6_SG_ID}-in-1`)}, image: ${S(`${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}`)} })`);
    console.log(`\n  90% 下：width / height 圆点 (${q.w.x.toFixed(0)}, ${q.w.y.toFixed(0)}) / (${q.h.x.toFixed(0)}, ${q.h.y.toFixed(0)})，image 圆点 (${q.image.x.toFixed(0)}, ${q.image.y.toFixed(0)})`);
    return shot(page, l4lCrop(union(q.load, q.sg), { pad: 60, minW: 1000, minH: 700 }, VP), 'l6-row-deleted', [
      { kind: 'box', x: q.w.x - 7, y: q.w.y - 7, w: q.w.w + 14, h: q.h.y + q.h.h - q.w.y + 14, color: C.green }, pin(q.w.x - 30, q.h.y + q.h.h / 2 + 14, '①', C.green),
      { kind: 'box', x: q.image.x - 7, y: q.image.y - 7, w: q.image.w + 14, h: q.image.h + 14, color: C.blue }, pin(q.image.x - 30, q.image.y - 12, '②', C.blue),
    ]);
  } },
  /** 第 6 步：按住 Ctrl 从蓝图左上方、加载图像 下面那一条空白处拖到最下面那个 浮点数 的右下角（真实框选）：六个带白边，右侧面板「选中了 6 个节点」 */
  'l6-box-select-bottom': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 5, null, { panel: true });
    const { after } = await boxSelectL6(page, { x: 345, y: 524 }, { x: 765, y: 936 }, PILE_DELETED);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-box-select-bottom', [
      pin(345, 524, '①', C.amber), pin(765, 936, '②', C.amber),
      ...(after.title ? [{ kind: 'box', x: after.title.el.x - 4, y: after.title.el.y - 4, w: after.title.el.w + 8, h: after.title.el.h + 8, color: C.green }] : []),
    ]);
  } },
  /** 第 7 步：按 Delete：左下一堆没了，图像对比 的 image_a 直接接到了 加载图像 上（线被接回来），创建列表 还在 */
  'l6-pile-deleted': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 5, null, { panel: true });
    await boxSelectL6(page, { x: 345, y: 524 }, { x: 765, y: 936 }, PILE_DELETED);
    await deleteSelectionL6(page, [46, 48, 51, 56, 95]);
    const r = await rects(page, `(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${COMPARE_ID}'); const l = n.inputs[0].link; return { cmp: ${N(COMPARE_ID)}, a: ${S(`${COMPARE_ID}-in-0`)}, aFrom: l == null ? null : String(app.graph.links.get(l).origin_id), load: ${N(LOAD_ID)} }; })()`);
    if (r.aFrom !== String(LOAD_ID)) throw new Error(`删完左下一堆之后 图像对比 的 image_a 来自 ${r.aFrom}，不是 加载图像`);
    await page.call('rightPanel', false); await page.parkMouse(1500, 990); await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-pile-deleted', [dotPin(r.a, '①', C.blue, 'left')]);
  } },
  /** 第 8 步：点一下 创建列表 的标题栏、按 Delete（真实点击 + 真按键）：画布上只剩 加载图像、Anima T2T、保存图像、图像对比 四个，四条线 */
  'l6-canvas-cleaned': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 7);
    await clickTitle(page, LIST_ID);
    await page.key('Delete'); await sleep(900);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    const r = await rects(page, `(() => { const g = app.graph; const from = (id, k) => { const l = g._nodes.find((n) => String(n.id) === String(id)).inputs[k].link; return l == null ? null : String(g.links.get(l).origin_id); }; return { ids: g._nodes.map((n) => String(n.id)).sort((a, b) => Number(a) - Number(b)), links: g.links.size, sel: P.selectedIds(), ov: P.overlays().length, imageFrom: from(${L6_SG_ID}, ${L6_SLOT_IMAGE_IN}), aFrom: from(${COMPARE_ID}, 0), bFrom: from(${COMPARE_ID}, 1), saveFrom: from(${L6_SAVE_ID}, 0), defs: (g.definitions?.subgraphs || []).map((d) => d.name) }; })()`);
    if (JSON.stringify(r.ids) !== JSON.stringify(['46', '48', '51', '56']) || r.links !== 4 || r.sel.length || r.ov || r.imageFrom !== '51' || r.aFrom !== '51' || r.bFrom !== '46' || r.saveFrom !== '46') throw new Error(`第 8 步删完之后不对：${JSON.stringify(r)}`);
    console.log(`\n  清场完：${r.ids.join(', ')}，连线 ${r.links}；image ← ${r.imageFrom}，image_a ← ${r.aFrom}，image_b ← ${r.bFrom}，保存图像 ← ${r.saveFrom}；子图定义 ${r.defs.join(' / ')}`);
    const { clip } = await wholeClipL6(page);
    return shot(page, clip, 'l6-canvas-cleaned', []);
  } },
  /** 第 9 步：点 Anima T2T 底部的「进入子图」（真实点击）：面包屑 L6 / Anima T2T，子图里的 19 个节点（前端适应视图）；面包屑和 加载模型补丁 框出 */
  'l6-subgraph-inside': { fresh: true, viewport: VP, async run(page) {
    // 右侧面板照学习者的样子开着（输出括号在它后面，04-01 同）
    await l6View(page, 8, null, { panel: true });
    const s = await enterSubgraphL6(page);
    if (s.nodesN !== 19 || s.inputs.length !== 12) throw new Error(`刚进子图应该是 19 个内层节点、括号 12 行：${JSON.stringify({ nodesN: s.nodesN, inputs: s.inputs })}`);
    console.log(`\n  面包屑「${s.crumbText}」；K采样器 ${JSON.stringify(s.ksPos)} 屏幕 (${s.ks.x.toFixed(0)}, ${s.ks.y.toFixed(0)})；输出括号在右侧面板（${s.right?.x?.toFixed(0)}）后面；视图 ${JSON.stringify(L6_IN_VIEW)}`);
    return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-subgraph-inside', [
      { kind: 'box', x: s.crumb.x - 6, y: s.crumb.y - 4, w: s.crumb.w + 12, h: s.crumb.h + 8, color: C.blue },
      { kind: 'box', x: s.patch.x - 4, y: s.patch.y - 4, w: s.patch.w + 8, h: s.patch.h + 8, color: C.green },
    ]);
  } },
  /** 第 10 步：点 加载模型补丁 的 名称 下拉，鼠标停在 anima-lllite-inpainting-v2.safetensors 上（框出；按钮上预显这一项，列表里三项）；真点选之后核控件的值 */
  'l6-patch-inpainting': { fresh: true, viewport: VP, async run(page) {
    const r = await selectComboInL6(page, 9, PATCH_INPAINT, { hoverShot: 'l6-patch-inpainting' });
    return r.png;
  } },
  /** 第 11 步：把 应用 Anima LLLite 左边的 掩码 圆点拖到输入括号最下面的灰点上松手（子图里真实拖动）：括号里多出一行 mask，一条线连到 应用的 掩码 */
  'l6-expose-mask': { fresh: true, viewport: VP, async run(page) {
    await l6InsideView(page, 10);
    const { after } = await exposeDotL6(page, L6_IN_APPLY, 3, 'mask');
    const r = await rects(page, `({ apply: ${N(L6_IN_APPLY)}, dot: ${S(`${L6_IN_APPLY}-in-3`)} })`);
    const br = inBracketRect(after);
    const color = await page.call('slotColor', `${L6_IN_APPLY}-in-3`) || C.blue;
    console.log(`\n  括号屏幕 x ${br.x.toFixed(0)}–${(br.x + br.w).toFixed(0)} y ${br.y.toFixed(0)}–${(br.y + br.h).toFixed(0)}；应用 的 掩码 圆点 (${r.dot.x.toFixed(0)}, ${r.dot.y.toFixed(0)})`);
    const y0 = Math.max(0, Math.min(br.y, r.apply.y) - 40);
    return shot(page, { x: CANVAS_MIN.x, y: y0, width: Math.min(VP[0], Math.ceil(r.apply.x + r.apply.w + 40)) - CANVAS_MIN.x, height: Math.min(VP[1] - y0, Math.max(br.y + br.h, r.apply.y + r.apply.h) + 40) }, 'l6-expose-mask', [dotPin({ x: r.dot.x, y: r.dot.y, w: r.dot.w, h: r.dot.h }, '①', color), pin(after.inSlots[SG_SLOT_MASK].screen.x - 26, after.inSlots[SG_SLOT_MASK].screen.y, '②', color)]);
  } },
  /** 第 12 步：按住 Ctrl 和 Alt 点一下 K采样器 左边的 Latent图像 圆点（真实点击）：从 空Latent图像 过来的那条线没了，两边的圆点空着 */
  'l6-latent-unplugged': { fresh: true, viewport: VP, async run(page) {
    const s = await l6InsideView(page, 11, { ids: [L6_IN_KS, L6_IN_EMPTY] });
    const { before } = await unplugCtrlAltL6(page);
    const r = await rects(page, `({ ks: ${N(L6_IN_KS)}, empty: ${N(L6_IN_EMPTY)}, ksDot: ${S(`${L6_IN_KS}-in-3`)}, emptyDot: ${S(`${L6_IN_EMPTY}-out-0`)} })`);
    if (!r.ksDot || !r.emptyDot) throw new Error('找不到 K采样器 的 Latent图像 圆点或 空Latent图像 的 Latent 圆点：' + JSON.stringify(r));
    console.log(`\n  K采样器 的 Latent图像 圆点 (${r.ksDot.x.toFixed(0)}, ${r.ksDot.y.toFixed(0)})，空Latent图像 的 Latent 圆点 (${r.emptyDot.x.toFixed(0)}, ${r.emptyDot.y.toFixed(0)})；视图 ${s.scale.toFixed(3)}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return shot(page, insideClip(s, union(r.ks, r.empty), { pad: 80, minW: 1000, minH: 500 }, VP), 'l6-latent-unplugged', [
      { kind: 'box', x: r.ksDot.x - 7, y: r.ksDot.y - 7, w: r.ksDot.w + 14, h: r.ksDot.h + 14, color: C.green }, pin(r.ksDot.x - 30, r.ksDot.y + r.ksDot.h / 2, '①', C.green),
      { kind: 'box', x: r.emptyDot.x - 7, y: r.emptyDot.y - 7, w: r.emptyDot.w + 14, h: r.emptyDot.h + 14, color: C.blue }, pin(r.emptyDot.x + r.emptyDot.w + 28, r.emptyDot.y - 26, '②', C.blue),
    ]);
  } },
  /** 第 13 步：把 K采样器 左边的 Latent图像 圆点拖到输入括号最下面的灰点上松手（子图里真实拖动）：括号里又多出一行 latent_image，一条线连到 K采样器 */
  'l6-expose-latent': { fresh: true, viewport: VP, async run(page) {
    await l6InsideView(page, 12);
    const { after } = await exposeDotL6(page, L6_IN_KS, 3, 'latent_image');
    const r = await rects(page, `({ ks: ${N(L6_IN_KS)}, dot: ${S(`${L6_IN_KS}-in-3`)} })`);
    const br = inBracketRect(after);
    const color = await page.call('slotColor', `${L6_IN_KS}-in-3`) || C.pink;
    console.log(`\n  括号屏幕 x ${br.x.toFixed(0)}–${(br.x + br.w).toFixed(0)} y ${br.y.toFixed(0)}–${(br.y + br.h).toFixed(0)}；K采样器 的 Latent图像 圆点 (${r.dot.x.toFixed(0)}, ${r.dot.y.toFixed(0)})`);
    const y0 = Math.max(0, Math.min(br.y, r.ks.y) - 40);
    return shot(page, { x: CANVAS_MIN.x, y: y0, width: Math.min(VP[0], Math.ceil(r.ks.x + r.ks.w + 40)) - CANVAS_MIN.x, height: Math.min(VP[1] - y0, Math.max(br.y + br.h, r.ks.y + r.ks.h) + 40) }, 'l6-expose-latent', [dotPin({ x: r.dot.x, y: r.dot.y, w: r.dot.w, h: r.dot.h }, '①', color), pin(after.inSlots[SG_SLOT_LATENT].screen.x - 26, after.inSlots[SG_SLOT_LATENT].screen.y, '②', color)]);
  } },
  /** 第 14 步：点面包屑上的 L6 回到外面（真实点击）：Anima T2T 左上角多了 mask 和 latent_image 两个口（和 image 一起排在 width 上面），整幅 */
  'l6-canvas-ports': { fresh: true, viewport: VP, async run(page) {
    await l6InsideView(page, 13);
    await l6BackOutside(page);
    const r = await rects(page, `({ imageDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}'), maskDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_MASK_IN}'), latentDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_LATENT_IN}'), imageFrom: (() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); const l = n.inputs[${L6_SLOT_IMAGE_IN}].link; return l == null ? null : String(app.graph.links.get(l).origin_id); })() })`);
    if (!r.imageDot || !r.maskDot || !r.latentDot || r.imageFrom !== String(LOAD_ID)) throw new Error(`回到外面之后实例的三个口不对：${JSON.stringify(r)}`);
    const { clip } = await wholeClipL6(page);
    return shot(page, clip, 'l6-canvas-ports', [
      { kind: 'box', x: r.imageDot.x - 7, y: r.imageDot.y - 7, w: r.imageDot.w + 14, h: r.latentDot.y + r.latentDot.h - r.imageDot.y + 14, color: C.green },
      { kind: 'box', x: r.imageDot.x - 7, y: r.imageDot.y - 7, w: r.imageDot.w + 14, h: r.imageDot.h + 14, color: C.blue },
    ]);
  } },
  /** 第 15 步：在 加载图像 上点右键，菜单太长就在菜单上滚轮向下滚，点「用遮罩编辑器打开」（真实点击）：全屏的遮罩编辑器；截完 Escape / 取消收掉 */
  'l6-maskeditor-open': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 14);
    const m = await openMaskEditorL6(page);
    await page.mouse('mouseMoved', 20, 520); await sleep(400); await page.call('nextFrame');
    // 最上面那一格是默认选中的 画笔（带 Selected 类；五个图标都没有 title，别按文字找）
    const brush = m.tools.find((t) => t.selected) || m.tools[0];
    if (!brush || brush.i !== 0 || brush.r.y > 160) throw new Error(`遮罩编辑器左边第一格不是选中的画笔：${JSON.stringify(m.tools)}`);
    console.log(`\n  ③ 框在左边第 ${brush.i + 1} 格（y ${brush.r.y.toFixed(0)}，Selected ${brush.selected}），中心 (${(brush.r.x + brush.r.w / 2).toFixed(0)}, ${(brush.r.y + brush.r.h / 2).toFixed(0)})`);
    const png = await shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-maskeditor-open', [
      { kind: 'box', x: m.save.x - 44, y: m.save.y - 16, w: 88, h: 32, color: C.amber }, pin(m.save.x - 70, m.save.y, '①', C.amber),
      { kind: 'box', x: m.thick.x - 10, y: m.thick.y - 6, w: m.thick.w + 150, h: m.thick.h + 12, color: C.green }, pin(m.thick.x + 6, m.thick.y - 26, '②', C.green),
      { kind: 'box', x: brush.r.x - 4, y: brush.r.y - 4, w: brush.r.w + 8, h: brush.r.h + 8, color: C.pink }, pin(brush.r.x + brush.r.w + 22, brush.r.y + brush.r.h / 2, '③', C.pink),
    ]);
    await closeMaskEditorL6(page);
    return png;
  } },
  /** 第 16 步：点 厚度 的数字框、Ctrl+A、输 100、回车（真实输入）：笔刷设置 近景，厚度 100（框出），滑块走到右边；截完取消 */
  'l6-maskeditor-brush': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 14);
    const m = await openMaskEditorL6(page);
    await setThicknessL6(page, 100);
    const r = await rects(page, `(() => { const P = window.__shot; const t = P.textRect(/^笔刷设置$/); let panel = null; if (t) { let e = ${MASK_THICK}; while (e && !/笔刷设置/.test(e.innerText || '')) e = e.parentElement; panel = e ? P.rect(e) : null; } const thick = P.rect(${MASK_THICK}); const range = (() => { const el = (() => { let e = ${MASK_THICK}; while (e && !e.querySelector('input[type=range]')) e = e.parentElement; return e?.querySelector('input[type=range]') ?? null; })(); return P.rect(el); })(); return { panel, thick, range, value: (${MASK_THICK})?.value }; })()`);
    if (!r.panel || !r.thick) throw new Error('笔刷设置面板 / 厚度 框找不到：' + JSON.stringify(r));
    console.log(`\n  笔刷设置面板 (${r.panel.x.toFixed(0)}, ${r.panel.y.toFixed(0)} ${r.panel.w.toFixed(0)}×${r.panel.h.toFixed(0)})；厚度 框 (${r.thick.x.toFixed(0)}, ${r.thick.y.toFixed(0)}) 值 ${r.value}；滑块 ${r.range ? JSON.stringify([r.range.x, r.range.y, r.range.w, r.range.h].map(Math.round)) : '没有'}`);
    await page.mouse('mouseMoved', 20, 520); await sleep(400); await page.call('nextFrame');
    const png = await shot(page, l4lCrop(r.panel, { pad: 40, minW: 900, minH: 600 }, VP), 'l6-maskeditor-brush', [{ kind: 'box', x: r.thick.x - 4, y: r.thick.y - 4, w: r.thick.w + 8, h: r.thick.h + 8, color: C.green }, pin(r.thick.x - 24, r.thick.y + r.thick.h / 2, '①', C.green)]);
    await closeMaskEditorL6(page);
    return png;
  } },
  /** 第 17 步：在脸上按住左键来回涂，比脸大一圈（CDP 画笔）：涂过的地方盖一层暗色，鼠标下是画笔的圆圈，左上角缩略图里多了一块白；截完取消（不保存） */
  'l6-maskeditor-painted': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 14);
    const m = await openMaskEditorL6(page);
    await setThicknessL6(page, 100);
    const p = await paintFaceL6(page, m);
    await page.call('nextFrame');
    const png = await shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l6-maskeditor-painted', []);
    await closeMaskEditorL6(page);
    return png;
  } },
  /** 第 18 步：点「保存」（真实点击）：编辑器关了，加载图像 的 图像 一栏换成 clipspace-painted-masked- 开头的文件名（框出）、预览里脸是黑的；文件名写进 sidecar-34.json */
  'l6-maskeditor-saved': { fresh: true, viewport: VP, async run(page) {
    await l6View(page, 14);
    const m = await openMaskEditorL6(page);
    await setThicknessL6(page, 100);
    await paintFaceL6(page, m);
    const s = await saveMaskL6(page);
    await sleep(1500);
    // 近景放大到 90%（56% 下文件名那一栏只露几个字母）
    await centerOnG(page, [LOAD_ID], { scale: 0.9, vw: VP, shift: [60, 0] }); await page.call('nextFrame');
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    const r = await rects(page, `({ n: ${N(LOAD_ID)}, image: ${W(LOAD_ID, 'image')}, shown: (P.nodeEl(${LOAD_ID})?.querySelector('[data-widget-name="image"]')?.innerText || '').replace(/\\s+/g, ' ').trim(), main: P.domRect('[data-node-id="${LOAD_ID}"] [data-testid=main-image]'), mask: ${S(`${LOAD_ID}-out-1`)} })`);
    console.log(`\n  加载图像：预览 ${r.main ? `${r.main.w.toFixed(0)}×${r.main.h.toFixed(0)}` : '没有'}；图像 一栏显示「${r.shown}」`);
    return shot(page, l4lCrop(r.n, { pad: 50, minW: 900, minH: 500 }, VP), 'l6-maskeditor-saved', [{ kind: 'box', x: r.image.row.x - 4, y: r.image.row.y - 4, w: r.image.row.w + 8, h: r.image.row.h + 8, color: C.green }, pin(r.image.row.x - 34, r.image.row.y + r.image.row.h / 2, '①', C.green), dotPin(r.mask, '②', C.blue)]);
  } },
  /** 第 19 步：在 加载图像 下面双击、输 GrowMask：第一条 扩展遮罩（框出），第二条 裁剪遮罩 */
  'l6-search-growmask': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-growmask', 19, 'GrowMask', /^扩展遮罩/, l6Pos('grow'), { around: [LOAD_ID, L6_SG_ID], rows: [[1, /^裁剪遮罩/]] }); } },
  /** 第 20 步：扩展遮罩 放到 加载图像 的正下方（真实搜索框回车、放下）：左边 掩码 圆点，中间 扩展 0，下面「显示高级输入」，右边 掩码 圆点 */
  'l6-growmask-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 20, 'GrowMask', l6Pos('grow'), { around: [LOAD_ID, L6_SG_ID] });
    if (a.fin.value.expand !== 0 || a.fin.value.tapered_corners !== true || a.fin.inputs.some((i) => i.includes('linked')) || a.fin.id !== String(GROW_ID)) throw new Error(`扩展遮罩 刚加上的默认值 / id 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, load: ${N(LOAD_ID)}, inn: ${S(`${a.id}-in-0`)}, expand: ${W(a.id, 'expand')}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  扩展遮罩（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.load.x - 10, y: r.load.y - 10, w: r.load.w + 10, h: r.load.h + 10 }), { pad: 70, minW: 1000, minH: 700 }, VP), 'l6-growmask-placed', [dotPin(r.inn, '①', C.blue, 'left'), ...rowPin(r.expand, '②', C.green), dotPin(r.out, '③', C.blue)]);
  } },
  /** 第 21 步：加载图像 右边的 遮罩 连到 扩展遮罩 左边的 掩码（真实拖动） */
  'l6-link-growmask': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-growmask', 21, `${LOAD_ID}-out-1`, `${GROW_ID}-in-0`, { extraIds: [L6_SG_ID] })).png; } },
  /** 第 22 步：扩展遮罩 的 扩展 改成 8（真实输入） */
  'l6-growmask-8': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL6(page, 'l6-growmask-8', 22, GROW_ID, 'expand', '8', { expect: 8 }); } },
  /** 第 23 步：在 扩展遮罩 右边双击、输 MaskPreview：第一条 预览遮罩（框出）；后面是 Impact Pack 的 SEGS 预览、SAM3 跟踪预览 */
  'l6-search-maskpreview': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-maskpreview', 23, 'MaskPreview', /^预览遮罩/, l6Pos('maskPreview'), { around: [GROW_ID, L6_SG_ID], rows: [[1, /SEGS/], [2, /CNet/], [3, /SAM3/]] }); } },
  /** 第 24 步：预览遮罩 放到 扩展遮罩 的右边（真实放下）：一个小节点，左边 遮罩 圆点，右边 mask 圆点 */
  'l6-maskpreview-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 24, 'MaskPreview', l6Pos('maskPreview'), { around: [GROW_ID, L6_SG_ID] });
    if (a.fin.inputs.some((i) => i.includes('linked')) || a.fin.outputs.join() !== 'mask:MASK' || a.fin.id !== String(MASKPREVIEW_ID)) throw new Error(`刚加的 预览遮罩 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, grow: ${N(GROW_ID)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  预览遮罩（${a.id}）：${a.fin.outputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, r.grow), { pad: 70, minW: 1000, minH: 600 }, VP), 'l6-maskpreview-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.out, '②', C.blue)]);
  } },
  /** 第 25 步：扩展遮罩 右边的 掩码 连到 预览遮罩 左边的 遮罩（真实拖动） */
  'l6-link-maskpreview': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-maskpreview', 25, `${GROW_ID}-out-0`, `${MASKPREVIEW_ID}-in-0`, { extraIds: [L6_SG_ID] })).png; } },
  /** 第 26 步：在 扩展遮罩 下面双击、输 VAEEncodeForInpaint：只有一条，VAE编码（局部重绘）（框出） */
  'l6-search-vaeencode': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-vaeencode', 26, 'VAEEncodeForInpaint', /^VAE编码（局部重绘）/, l6Pos('vaeEnc'), { around: [GROW_ID] }); } },
  /** 第 27 步：VAE编码（局部重绘） 放到 扩展遮罩 的正下方（真实放下）：左边 像素 / vae / 遮罩 三个圆点，中间一栏 扩展遮罩 6，右边 Latent 圆点 */
  'l6-vaeencode-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 27, 'VAEEncodeForInpaint', l6Pos('vaeEnc'), { around: [GROW_ID] });
    if (a.fin.value.grow_mask_by !== 6 || a.fin.inputs.some((i) => i.includes('linked')) || a.fin.id !== String(VAEENC_ID)) throw new Error(`VAE编码（局部重绘） 刚加上的默认值 / id 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, grow: ${N(GROW_ID)}, in: [0, 1, 2].map((k) => P.slotRect(${a.id}, ${a.id} + '-in-' + k)), growRow: ${W(a.id, 'grow_mask_by')}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  VAE编码（局部重绘）（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    const dots = union(...r.in.filter(Boolean));
    return shot(page, l4lCrop(union(r.n, r.grow), { pad: 70, minW: 1000, minH: 600 }, VP), 'l6-vaeencode-placed', [
      { kind: 'box', x: dots.x - 6, y: dots.y - 6, w: dots.w + 12, h: dots.h + 12, color: C.pink }, pin(dots.x - 26, dots.y + dots.h / 2, '①', C.pink),
      ...rowPin(r.growRow, '②', C.green), dotPin(r.out, '③', C.pink),
    ]);
  } },
  /** 第 28 步：加载图像 右边的 图像 再拖一条，连到 VAE编码（局部重绘） 左边的 像素（真实拖动；它的 图像 上去 Anima T2T、图像对比 的两条还在） */
  'l6-link-pixels': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-pixels', 28, `${LOAD_ID}-out-0`, `${VAEENC_ID}-in-0`, { extraIds: [L6_SG_ID, COMPARE_ID], outLinks: 3 })).png; } },
  /** 第 29 步：在 VAE编码（局部重绘） 下面双击、输 VAELoader：第一条 加载VAE（框出） */
  'l6-search-vaeloader': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-vaeloader', 29, 'VAELoader', /^加载VAE/, l6Pos('vaeLoad'), { around: [VAEENC_ID], rows: [[1, /LTXV/]] }); } },
  /** 第 30 步：加载VAE 放到 VAE编码（局部重绘） 的正下方（真实放下）：一栏 vae名称，已经是 qwen_image_vae.safetensors（框出），右边 VAE 圆点 */
  'l6-vaeloader-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 30, 'VAELoader', l6Pos('vaeLoad'), { around: [VAEENC_ID] });
    if (a.fin.value.vae_name !== 'qwen_image_vae.safetensors' || a.fin.inputs.some((i) => i.includes('linked')) || a.fin.id !== String(VAELOAD_ID)) throw new Error(`刚加的 加载VAE 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, enc: ${N(VAEENC_ID)}, name: ${W(a.id, 'vae_name')}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  加载VAE（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.enc.x - 10, y: r.enc.y - 10, w: r.enc.w + 10, h: r.enc.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l6-vaeloader-placed', [{ kind: 'box', x: r.name.ctrl.x - 3, y: r.name.ctrl.y - 3, w: r.name.ctrl.w + 6, h: r.name.ctrl.h + 6, color: C.green }, pin(r.name.row.x - 24, r.name.row.y + r.name.row.h / 2, '①', C.green), dotPin(r.out, '②', C.pink)]);
  } },
  /** 第 31 步：加载VAE 右边的 VAE 连到 VAE编码（局部重绘） 左边的 vae（真实拖动） */
  'l6-link-vae': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-vae', 31, `${VAELOAD_ID}-out-0`, `${VAEENC_ID}-in-1`, { extraIds: [GROW_ID] })).png; } },
  /** 第 32 步：扩展遮罩 右边的 掩码 再拖一条，连到 VAE编码（局部重绘） 左边的 遮罩（真实拖动；去 预览遮罩 的那条还在） */
  'l6-link-mask-vae': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-mask-vae', 32, `${GROW_ID}-out-0`, `${VAEENC_ID}-in-2`, { extraIds: [MASKPREVIEW_ID], outLinks: 2 })).png; } },
  /** 第 33 步：看一眼 VAE编码（局部重绘） 的 扩展遮罩 一栏是 6（不走真实路径） */
  'l6-grow-6': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await l6Focus(page, 32, [VAEENC_ID, GROW_ID], `({ n: ${N(VAEENC_ID)}, row: ${W(VAEENC_ID, 'grow_mask_by')}, shown: document.querySelector('[data-node-id="${VAEENC_ID}"] [data-widget-name="grow_mask_by"] input')?.value, value: window.__shot.widget(${VAEENC_ID}, 'grow_mask_by') })`, { pad: 60, minW: 900, minH: 500 });
    if (String(r.shown) !== '6' || r.value !== 6) throw new Error(`VAE编码（局部重绘） 的 扩展遮罩 一栏显示 ${JSON.stringify(r.shown)}（模型 ${r.value}），不是 6`);
    console.log(`\n  扩展遮罩 一栏框里 ${r.shown}（模型 ${r.value}）`);
    return shot(page, clip, 'l6-grow-6', [...rowPin(r.row, '①', C.green)]);
  } },
  /** 第 34 步：VAE编码（局部重绘） 右边的 Latent 连到 Anima T2T 顶上的 latent_image（真实拖动） */
  'l6-link-latent-b': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-latent-b', 34, `${VAEENC_ID}-out-0`, `${L6_SG_ID}-in-${L6_SLOT_LATENT_IN}`, { extraIds: [LOAD_ID] })).png; } },
  /** 第 35 步：扩展遮罩 右边的 掩码 再拖一条，连到 Anima T2T 顶上的 mask（真实拖动；它的 掩码 上现在三条线） */
  'l6-link-mask-t2t': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-mask-t2t', 35, `${GROW_ID}-out-0`, `${L6_SG_ID}-in-${L6_SLOT_MASK_IN}`, { extraIds: [MASKPREVIEW_ID, VAEENC_ID], outLinks: 3 })).png; } },
  /** 第 36 步：看一眼 Anima T2T 顶上的三个口（不走真实路径）：image、mask、latent_image 都接着线，image 那条从 加载图像 直接来，width / height 空着 */
  'l6-image-already': { fresh: true, viewport: VP, async run(page) {
    const expr = `(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); const from = (k) => { const l = n.inputs[k].link; return l == null ? null : String(app.graph.links.get(l).origin_id); }; return { sg: ${N(L6_SG_ID)}, load: ${N(LOAD_ID)}, image: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}'), mask: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_MASK_IN}'), latent: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_LATENT_IN}'), w: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-0'), h: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-1'), from: [${L6_SLOT_IMAGE_IN}, ${L6_SLOT_MASK_IN}, ${L6_SLOT_LATENT_IN}, 0, 1].map(from) }; })()`;
    const { r, clip } = await l6Focus(page, 35, [L6_SG_ID, LOAD_ID], expr, { pad: 60, minW: 1000, minH: 700 });
    if (JSON.stringify(r.from) !== JSON.stringify([String(LOAD_ID), String(GROW_ID), String(VAEENC_ID), null, null]) || !r.image || !r.mask || !r.latent || !r.w || !r.h) throw new Error(`第 36 步 Anima T2T 的口不对：${JSON.stringify(r.from)}`);
    console.log(`\n  image ← ${r.from[0]}，mask ← ${r.from[1]}，latent_image ← ${r.from[2]}，width / height 空着；三个圆点 y ${r.image.y.toFixed(0)} / ${r.mask.y.toFixed(0)} / ${r.latent.y.toFixed(0)}`);
    return shot(page, clip, 'l6-image-already', [
      { kind: 'box', x: r.image.x - 7, y: r.image.y - 7, w: r.image.w + 14, h: r.latent.y + r.latent.h - r.image.y + 14, color: C.green }, pin(r.image.x - 24, r.mask.y + r.mask.h / 2, '①', C.green),
      { kind: 'box', x: r.w.x - 7, y: r.w.y - 7, w: r.w.w + 14, h: r.h.y + r.h.h - r.w.y + 14, color: C.amber }, pin(r.w.x - 24, r.w.y + r.w.h / 2, '②', C.amber),
    ]);
  } },
  /** 第 37 步：点 Anima T2T 的 text 框、Ctrl+A、输入带眼睛颜色的表情提示词、回车（真实输入）：text 框里换成了这句，text_1 还是负向模板 */
  'l6-prompt-b': { fresh: true, viewport: VP, async run(page) { return promptShotL6(page, 'l6-prompt-b', 36, PROMPT_B); } },
  /** 第 38 步：把 保存图像 的前缀改成 Anima/L6_face（真实输入） */
  'l6-prefix-face': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL6(page, 'l6-prefix-face', 38, L6_SAVE_ID, 'filename_prefix', PREFIX_FACE, { extraIds: [L6_SG_ID] }); } },
  /** 第 38 步的整幅：路线 B 接完（56% 的视图），新加的四个节点框出 */
  'l6-canvas-route-b': { fresh: true, viewport: VP, async run(page) {
    const r = await l6Canvas(page, 38, `({ zoom: P.textRect(/^\\d+%$/), neu: ${l6Nodes(ROUTE_B_NEW)} })`);
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)} ${r.zoom?.text}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l6-canvas-route-b', r.neu.map((n) => ({ kind: 'box', x: n.x - 3, y: n.y - 3, w: n.w + 6, h: n.h + 6, color: C.green })));
  } },
  /** 第 39 步：点「运行」（真实出图，先清缓存：Anima T2T 蓝框 + 顶上细进度条，约 30 秒）；产物 Anima/L6_face_00002_ 登记成 l6-b-after；
   *  跑完加临时的 MaskToImage + 保存图像 从 扩展遮罩 存一张遮罩（Anima/L6_masktmp，走缓存几秒），和原图左右拼成 l6-b-before；遮罩外像素差用 33 的 maskdiff33.mjs 算；另存 figures-out/l6-front/l6-running-b/ */
  'l6-running-b': { fresh: true, viewport: VP, async run(page) {
    return l6RunShot(page, 'l6-running-b', 38, {
      minProgress: 0.15, free: true, extraIds: [LOAD_ID, GROW_ID, MASKPREVIEW_ID, VAEENC_ID, VAELOAD_ID, L6_SAVE_ID], tag: 'l6-running-b',
      expect: (api, extra, check) => {
        const bad = [];
        const pl = api[`${L6_SG_ID}:${L6_IN_PATCH}`]?.inputs || {};
        if (pl.name !== PATCH_INPAINT) bad.push(`加载模型补丁 ${JSON.stringify(pl)}`);
        const ap = api[`${L6_SG_ID}:${L6_IN_APPLY}`]?.inputs || {};
        if (ap.strength !== 1 || ap.start_percent !== 0 || ap.end_percent !== 1 || apiSrc(api, `${L6_SG_ID}:${L6_IN_APPLY}`, 'image') !== String(LOAD_ID) || apiSrc(api, `${L6_SG_ID}:${L6_IN_APPLY}`, 'mask') !== String(GROW_ID)) bad.push(`应用 Anima LLLite ${JSON.stringify(ap)}`);
        const ks = api[`${L6_SG_ID}:${L6_IN_KS}`]?.inputs || {};
        if (apiSrc(api, `${L6_SG_ID}:${L6_IN_KS}`, 'latent_image') !== String(VAEENC_ID) || ks.seed !== 42 || apiSrc(api, `${L6_SG_ID}:${L6_IN_KS}`, 'steps') !== `${L6_SG_ID}:41` || apiSrc(api, `${L6_SG_ID}:${L6_IN_KS}`, 'cfg') !== `${L6_SG_ID}:42` || ks.sampler_name !== 'euler' || ks.scheduler !== 'simple' || ks.denoise !== 1) bad.push(`K采样器 ${JSON.stringify(ks)}`);
        if ((api[`${L6_SG_ID}:20`]?.inputs?.text || '').trim() !== PROMPT_B) bad.push(`正面提示词 ${JSON.stringify(api[`${L6_SG_ID}:20`]?.inputs?.text)}`);
        if (api[`${L6_SG_ID}:43`]?.inputs?.value !== false) bad.push(`开关 ${JSON.stringify(api[`${L6_SG_ID}:43`]?.inputs)}`);
        const gm = api[String(GROW_ID)]?.inputs || {};
        if (gm.expand !== 8 || JSON.stringify(gm.mask) !== JSON.stringify([String(LOAD_ID), 1])) bad.push(`扩展遮罩 ${JSON.stringify(gm)}`);
        const ve = api[String(VAEENC_ID)]?.inputs || {};
        if (ve.grow_mask_by !== 6 || apiSrc(api, VAEENC_ID, 'pixels') !== String(LOAD_ID) || apiSrc(api, VAEENC_ID, 'vae') !== String(VAELOAD_ID) || apiSrc(api, VAEENC_ID, 'mask') !== String(GROW_ID)) bad.push(`VAE编码（局部重绘） ${JSON.stringify(ve)}`);
        const li = api[String(LOAD_ID)]?.inputs?.image || '';
        if (!/^clipspace-painted-masked-\d+\.png/.test(li)) bad.push(`加载图像 ${JSON.stringify(li)}`);
        if (api[String(L6_SAVE_ID)]?.inputs?.filename_prefix !== PREFIX_FACE) bad.push('保存图像 的前缀不是 Anima/L6_face');
        check(/^L6_face_\d+_/);
        return bad;
      },
      after: async ({ extra, check }) => {
        const face = check(/^L6_face_\d+_/);
        saveResult('l6-b-after', face.buf, { prompt: face.texts.prompt, workflow: face.texts.workflow });
        console.log(`\n  l6-b-after ← ${face.file.filename}（${face.size.width}×${face.size.height}）`);
        const m = await saveViaTempL6(page, 38, GROW_ID, 0, 'Anima/L6_masktmp', 'l6-b-before', { viaMask: true });
        await pairResultL6('l6-b-before', readFileSync(join(INPUT_DIR, 'L0_00001_.png')), m.buf, { prompt: m.texts.prompt, workflow: JSON.stringify(l6Stage(38)) });
        const diff = maskDiffL6(join(OUTPUT_DIR, 'Anima', face.file.filename), m.local);
        return { maskDiff: diff };
      },
    });
  } },
  /** 第 40 步：运行之后 预览遮罩 里那张黑底白脸的近景（同一个页面会话里再「运行」一次：不清缓存，走缓存几秒，图照样送到节点上） */
  'l6-mask-preview': { fresh: true, viewport: VP, async run(page) {
    await l6RunShot(page, 'l6-mask-preview', 38, { free: false, fast: true, shot: false });
    return maskPreviewShotL6(page, 'l6-mask-preview');
  } },
  /** 第 41 步：鼠标放到 图像对比 的图上左右挪（真实鼠标移动；先在同一会话里「运行」一次走缓存，让 图像对比 取到图）：竖线挪到头发上 */
  'l6-compare-b': { fresh: true, viewport: VP, async run(page) {
    await l6RunShot(page, 'l6-compare-b', 38, { free: false, fast: true, shot: false });
    return compareHoverL6(page, 'l6-compare-b', [0.72, 0.22]);
  } },
  /** 第 42 步：在 加载图像 左边那块空白处双击、输 Painter：第一条就叫 Painter（框出） */
  'l6-search-painter': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-painter', 42, 'Painter', /^Painter/, l6Pos('painter'), { around: [LOAD_ID], newSize: [450, 800] }); } },
  /** 第 43 步：Painter 放到 加载图像 的左边（不走真实路径：放下来 450 × 800，最后那一下点在它的画布上会涂一个点；照 l6Stage 摆）：
   *  上面一块 512 × 512 的黑色画布，下面 工具 画笔 / 橡皮擦、光标大小 20（滑块）、取色器、硬度、宽度、高度、背景、清除；左边 图像 输入圆点，右边 图像、遮罩 两个输出圆点 */
  'l6-painter-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await l6Focus(page, 43, [PAINTER_ID, LOAD_ID], `({ n: ${N(PAINTER_ID)}, load: ${N(LOAD_ID)}, inn: ${S(`${PAINTER_ID}-in-0`)}, image: ${S(`${PAINTER_ID}-out-0`)}, mask: ${S(`${PAINTER_ID}-out-1`)}, slider: P.domRect('[data-node-id="${PAINTER_ID}"] [role=slider]'), canvas: P.domRect('[data-node-id="${PAINTER_ID}"] canvas'), text: (P.nodeEl(${PAINTER_ID})?.innerText || '').replace(/\\s+/g, ' '), widgets: app.graph._nodes.find((n) => String(n.id) === '${PAINTER_ID}').widgets.map((w) => w.name + '=' + String(w.value)).join(' | ') })`, { pad: 60, minW: 1000, minH: 900 });
    if (!/光标大小/.test(r.text) || !/mask=/.test(r.widgets) || !r.canvas?.w || !r.slider) throw new Error(`Painter 刚放下的样子不对：${JSON.stringify({ text: r.text, widgets: r.widgets, canvas: r.canvas, slider: r.slider })}`);
    console.log(`\n  Painter：${r.widgets}；节点 ${r.n.w.toFixed(0)}×${r.n.h.toFixed(0)}，画布 ${r.canvas.w.toFixed(0)}×${r.canvas.h.toFixed(0)}；节点文字「${r.text}」`);
    return shot(page, clip, 'l6-painter-added', [dotPin(r.inn, '①', C.blue, 'left'), { kind: 'box', x: r.slider.x - 3, y: r.slider.y - 3, w: r.slider.w + 6, h: r.slider.h + 6, color: C.green }, pin(r.slider.x + r.slider.w / 2, r.slider.y - 20, '②', C.green), dotPin(r.image, '③', C.blue), pinNear(r.mask, 0, '④', C.blue)]);
  } },
  /** 第 44 步：加载图像 右边的 图像 再拖一条，连到 Painter 左边的 图像（真实拖动；底图） */
  'l6-link-painter-image': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-painter-image', 44, `${LOAD_ID}-out-0`, `${PAINTER_ID}-in-0`, { outLinks: 4 })).png; } },
  /** 第 45 步：按住 光标大小 的滑块圆点往右拖到滑轨中间（真实拖动）：数字从 20 变成 100 左右 */
  'l6-painter-cursor': { fresh: true, viewport: VP, async run(page) {
    await l6Focus(page, 43, [PAINTER_ID], `({ n: ${N(PAINTER_ID)}, slider: P.domRect('[data-node-id="${PAINTER_ID}"] [role=slider]') })`, { pad: 40, minW: 900, minH: 900 });
    const d = await dragCursorSliderL6(page);
    await page.parkMouse(1500, 990); await page.call('nextFrame');
    const r2 = await rects(page, `({ n: ${N(PAINTER_ID)}, slider: P.domRect('[data-node-id="${PAINTER_ID}"] [role=slider]'), row: (() => { let e = document.querySelector('[data-node-id="${PAINTER_ID}"] [role=slider]'); while (e && (e.getBoundingClientRect().width < 160 || e.getBoundingClientRect().height < 18)) e = e.parentElement; return P.rect(e); })() })`);
    if (!r2.row || !r2.slider) throw new Error('Painter 里 光标大小 那一行找不到：' + JSON.stringify(r2));
    const side = readSidecar() || {};
    side.painterBrushSize = d.after.brush;
    writeFileSync(L6_SIDECAR, JSON.stringify(side, null, 2));
    console.log(`\n  光标大小 那一行 (${r2.row.x.toFixed(0)}, ${r2.row.y.toFixed(0)} ${r2.row.w.toFixed(0)}×${r2.row.h.toFixed(0)})`);
    return shot(page, l4lCrop(r2.row, { pad: 30, minW: 900, minH: 500 }, VP), 'l6-painter-cursor', [{ kind: 'box', x: r2.slider.x - 3, y: r2.slider.y - 3, w: r2.slider.w + 6, h: r2.slider.h + 6, color: C.green }, pin(r2.slider.x + r2.slider.w / 2, r2.slider.y - 22, '①', C.green)]);
  } },
  /** 第 46 步：用画笔在画布左上角来回涂一块（CDP 画笔；画布上看不到原图，按位置涂）：那一块涂满白色笔迹，鼠标下是画笔的圆圈 */
  'l6-painter-painted': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await l6Focus(page, 43, [PAINTER_ID], `({ n: ${N(PAINTER_ID)} })`, { pad: 40, minW: 900, minH: 900 });
    const d = await dragCursorSliderL6(page);
    await paintBlockL6(page);
    await page.call('nextFrame');
    return shot(page, clip, 'l6-painter-painted', []);
  } },
  /** 第 47 步：在画布空白处点一下（真实点击）：看不出什么变化（涂完节点本来就没选着）；笔迹不是这一下存的——点「运行」时（graphToPrompt）才存成 input 文件夹里的 painter-<节点号>-<时间戳>.png，这里照「运行」那样调一次 graphToPrompt 拿文件名写进 sidecar-34.json */
  'l6-painter-stored': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await l6Focus(page, 43, [PAINTER_ID], `({ n: ${N(PAINTER_ID)} })`, { pad: 40, minW: 900, minH: 900 });
    await dragCursorSliderL6(page);
    await paintBlockL6(page);
    const tb0 = await page.evaluate(`!!document.querySelector('[data-testid=selection-toolbox]')`);
    const s = await storePainterL6(page);
    const r = await rects(page, `({ n: ${N(PAINTER_ID)}, tb: !!document.querySelector('[data-testid=selection-toolbox]'), sel: P.selectedIds(), mask: window.__shot.widget(${PAINTER_ID}, 'mask') })`);
    if (r.tb || r.sel.length || r.mask !== s.mask) throw new Error(`在空白处点一下之后不对：${JSON.stringify({ tb: r.tb, sel: r.sel, mask: r.mask, want: s.mask })}`);
    console.log(`\n  涂完时选区工具栏 ${tb0} → 点空白后 ${r.tb}；点空白时 mask 控件还是「${s.before}」，graphToPrompt 之后「${r.mask}」`);
    await page.call('nextFrame');
    return shot(page, clip, 'l6-painter-stored', []);
  } },
  /** 第 48 步：把 Painter 右边的 图像 拖到 Anima T2T 顶上接着线的 image 圆点上松手（真实拖动；顶掉 加载图像 那条） */
  'l6-painter-image-t2t': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-painter-image-t2t', 48, `${PAINTER_ID}-out-0`, `${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}`, { extraIds: [LOAD_ID] })).png; } },
  /** 第 49 步：把 Painter 右边的 遮罩 拖到 Anima T2T 顶上接着线的 mask 圆点上松手（真实拖动；顶掉 扩展遮罩 那条） */
  'l6-painter-mask-t2t': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-painter-mask-t2t', 49, `${PAINTER_ID}-out-1`, `${L6_SG_ID}-in-${L6_SLOT_MASK_IN}`, { extraIds: [LOAD_ID, GROW_ID] })).png; } },
  /** 第 50 步：把 Painter 右边的 遮罩 再拖一条，拖到 预览遮罩 左边接着线的 遮罩 圆点上松手（真实拖动；顶掉 扩展遮罩 那条） */
  'l6-painter-mask-preview': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-painter-mask-preview', 50, `${PAINTER_ID}-out-1`, `${MASKPREVIEW_ID}-in-0`, { extraIds: [LOAD_ID], outLinks: 2 })).png; } },
  /** 第 51 步：在 预览遮罩 下面双击、输 EmptyLatentImage：第一条 空Latent图像（框出） */
  'l6-search-emptylatent': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-emptylatent', 51, 'EmptyLatentImage', /^空Latent图像/, l6Pos('empty'), { around: [MASKPREVIEW_ID] }); } },
  /** 第 52 步：空Latent图像 放到 预览遮罩 的正下方（真实放下）：三栏 宽度 1024、高度 1024、批量大小 1，右边 Latent 圆点 */
  'l6-emptylatent-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 52, 'EmptyLatentImage', l6Pos('empty'), { around: [MASKPREVIEW_ID] });
    if (a.fin.value.width !== 1024 || a.fin.value.height !== 1024 || a.fin.value.batch_size !== 1 || a.fin.id !== String(EMPTY_ID)) throw new Error(`刚加的 空Latent图像 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, mp: ${N(MASKPREVIEW_ID)}, w: ${W(a.id, 'width')}, h: ${W(a.id, 'height')}, b: ${W(a.id, 'batch_size')}, out: ${S(`${a.id}-out-0`)} })`);
    console.log(`\n  空Latent图像（${a.id}）：${a.fin.widgets.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.mp.x - 10, y: r.mp.y - 10, w: r.mp.w + 10, h: r.mp.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l6-emptylatent-placed', [{ kind: 'box', x: r.w.row.x - 2, y: r.w.row.y - 2, w: r.w.row.w + 4, h: r.b.row.y + r.b.row.h - r.w.row.y + 4, color: C.green }, pin(r.w.row.x - 24, r.h.row.y + r.h.row.h / 2, '①', C.green), dotPin(r.out, '②', C.pink)]);
  } },
  /** 第 53 步：在 空Latent图像 下面双击、输 GetImageSize：只有一条，获取图像尺寸（框出） */
  'l6-search-getsize': { fresh: true, viewport: VP, async run(page) { return searchShotL6(page, 'l6-search-getsize', 53, 'GetImageSize', /^获取图像尺寸/, l6Pos('getSize'), { around: [EMPTY_ID] }); } },
  /** 第 54 步：获取图像尺寸 放到 空Latent图像 的正下方（真实放下）：左边 图像 圆点，右边 宽度、高度、批处理大小 三个圆点 */
  'l6-getsize-placed': { fresh: true, viewport: VP, async run(page) {
    const a = await addNodeL6(page, 54, 'GetImageSize', l6Pos('getSize'), { around: [EMPTY_ID] });
    if (a.fin.inputs.some((i) => i.includes('linked')) || a.fin.outputs.join() !== 'width:INT,height:INT,batch_size:INT' || a.fin.id !== String(GETSIZE_ID)) throw new Error(`刚加的 获取图像尺寸 不对：${JSON.stringify(a.fin)}`);
    const r = await rects(page, `({ n: ${N(a.id)}, el: ${N(EMPTY_ID)}, inn: ${S(`${a.id}-in-0`)}, w: ${S(`${a.id}-out-0`)}, h: ${S(`${a.id}-out-1`)} })`);
    console.log(`\n  获取图像尺寸（${a.id}）：${a.fin.outputs.join(' | ')}；节点文字「${a.fin.text}」`);
    return shot(page, l4lCrop(union(r.n, { x: r.el.x - 10, y: r.el.y - 10, w: r.el.w + 10, h: r.el.h + 10 }), { pad: 70, minW: 1000, minH: 600 }, VP), 'l6-getsize-placed', [dotPin(r.inn, '①', C.blue, 'left'), dotPin(r.w, '②', C.blue), pinNear(r.h, 0, '③', C.blue)]);
  } },
  /** 第 55 步：加载图像 右边的 图像 再拖一条，连到 获取图像尺寸 左边的 图像（真实拖动） */
  'l6-link-getsize': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-getsize', 55, `${LOAD_ID}-out-0`, `${GETSIZE_ID}-in-0`, { extraIds: [EMPTY_ID], outLinks: 4 })).png; } },
  /** 第 56 步：把 获取图像尺寸 右边的 宽度 圆点拖到 空Latent图像 的 宽度 数字框上松手（真实拖动）：数字框变成输入圆点，那一行只剩「宽度」两个字 */
  'l6-width-input': { fresh: true, viewport: VP, async run(page) { return widgetInputShotL6(page, 'l6-width-input', 55, `${GETSIZE_ID}-out-0`, EMPTY_ID, 'width', 0); } },
  /** 第 57 步：把 高度 圆点也拖到 高度 数字框上松手（真实拖动） */
  'l6-height-input': { fresh: true, viewport: VP, async run(page) { return widgetInputShotL6(page, 'l6-height-input', 56, `${GETSIZE_ID}-out-1`, EMPTY_ID, 'height', 1); } },
  /** 第 58 步：把 空Latent图像 右边的 Latent 拖到 Anima T2T 顶上接着线的 latent_image 圆点上松手（真实拖动；顶掉 VAE编码（局部重绘） 那条） */
  'l6-link-latent-a': { fresh: true, viewport: VP, async run(page) { return (await dragLinkL6(page, 'l6-link-latent-a', 58, `${EMPTY_ID}-out-0`, `${L6_SG_ID}-in-${L6_SLOT_LATENT_IN}`, { extraIds: [VAEENC_ID] })).png; } },
  /** 第 59 步：点一下 Anima T2T 上 value 那一栏的开关（真实点击）：开关变成开着，text 框还在原处 */
  'l6-switch-turbo': { fresh: true, viewport: VP, async run(page) {
    const sel = `[data-node-id="${L6_SG_ID}"] [data-widget-name="value"] button[role=switch], [data-node-id="${L6_SG_ID}"] [data-widget-name="value"] button`;
    const expr = `(() => { const P = window.__shot; const b = document.querySelector(${JSON.stringify(sel)}); return { n: ${N(L6_SG_ID)}, sw: P.rect(b), row: P.rect(document.querySelector('[data-node-id="${L6_SG_ID}"] [data-widget-name="value"]')), text: P.domRect('[data-node-id="${L6_SG_ID}"] [data-widget-name="text"] textarea, [data-node-id="${L6_SG_ID}"] [data-widget-name="text"] input') }; })()`;
    const { r, clip } = await l6Focus(page, 58, [L6_SG_ID], expr, { pad: 50, minW: 900, minH: 700 });
    if (!r.sw || !r.text) throw new Error(`Anima T2T 上 value 的开关 / text 框找不到：${JSON.stringify(r)}`);
    const before = await page.evaluate(`({ checked: document.querySelector(${JSON.stringify(sel)})?.getAttribute('aria-checked'), value: window.__shot.widget(${L6_SG_ID}, 'value') })`);
    if (before.value !== false) throw new Error(`点之前开关已经是开的：${JSON.stringify(before)}`);
    await page.click(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h / 2); await sleep(700);
    const after = await page.evaluate(`({ checked: document.querySelector(${JSON.stringify(sel)})?.getAttribute('aria-checked'), value: window.__shot.widget(${L6_SG_ID}, 'value'), text: !!document.querySelector('[data-node-id="${L6_SG_ID}"] [data-widget-name="text"] textarea, [data-node-id="${L6_SG_ID}"] [data-widget-name="text"] input') })`);
    if (after.checked !== 'true' || after.value !== true || !after.text) throw new Error(`点完开关之后不对：${JSON.stringify(after)}`);
    const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
    if (left.length) throw new Error('点完开关之后还有弹层：' + JSON.stringify(left));
    const r2 = await rects(page, expr);
    console.log(`\n  开关 ${JSON.stringify(before)} → ${JSON.stringify(after)}；开关 (${r2.sw.x.toFixed(0)}, ${r2.sw.y.toFixed(0)} ${r2.sw.w.toFixed(0)}×${r2.sw.h.toFixed(0)})`);
    return shot(page, clip, 'l6-switch-turbo', [{ kind: 'box', x: r2.sw.x - 4, y: r2.sw.y - 4, w: r2.sw.w + 8, h: r2.sw.h + 8, color: C.green }, pin(r2.row.x - 24, r2.row.y + r2.row.h / 2, '①', C.green)]);
  } },
  /** 第 60 步：点 Anima T2T 的 text 框、Ctrl+A、输入模板 A 全文再加一句红伞、回车（真实输入） */
  'l6-prompt-a': { fresh: true, viewport: VP, async run(page) { return promptShotL6(page, 'l6-prompt-a', 59, PROMPT_A); } },
  /** 第 61 步：把 strength 改成 0.65（真实输入；框里能填两位小数） */
  'l6-strength-065': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL6(page, 'l6-strength-065', 60, L6_SG_ID, 'strength', '0.65', { expect: 0.65 }); } },
  /** 第 62 步：把 保存图像 的前缀改成 Anima/L6_umbrella（真实输入） */
  'l6-prefix-umbrella': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL6(page, 'l6-prefix-umbrella', 62, L6_SAVE_ID, 'filename_prefix', PREFIX_UMBRELLA, { extraIds: [L6_SG_ID] }); } },
  /** 第 62 步的整幅：路线 A 接完（56% 的视图），新加的三个节点框出；顺手把这一版 app.graph.serialize() 存成给 35 的对照 figures-out/coldrun/l6xx/baseline/L6-34.json（不入库） */
  'l6-canvas-route-a': { fresh: true, viewport: VP, async run(page) {
    const r = await l6Canvas(page, 62, `({ zoom: P.textRect(/^\\d+%$/), neu: ${l6Nodes(ROUTE_A_NEW)} })`);
    console.log(`\n  整幅：缩放 ${r.scale.toFixed(3)} ${r.zoom?.text}，节点 ${JSON.stringify([r.all.x, r.all.y, r.all.w, r.all.h].map(Math.round))}`);
    const ser = await page.evaluate(`JSON.stringify(app.graph.serialize())`);
    const out = join(L6XX_DIR, 'baseline', 'L6-34.json');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, ser);
    const w = JSON.parse(ser);
    console.log(`\n  L6-34.json（sha256 ${sha256Sync(out).slice(0, 8)}…）：${w.nodes.length} 节点 / ${w.links.length} 线，子图 ${w.definitions.subgraphs[0].inputs.length} 个输入 / ${w.definitions.subgraphs[0].nodes.length} 个内层节点；加载图像「${w.nodes.find((n) => n.id === LOAD_ID)?.widgets_values?.[0]}」，Painter「${w.nodes.find((n) => n.id === PAINTER_ID)?.widgets_values?.[0]}」`);
    await page.parkMouse(VP[0] - 100, VP[1] - 60); await page.call('nextFrame');
    return shot(page, r.clip, 'l6-canvas-route-a', r.neu.map((n) => ({ kind: 'box', x: n.x - 3, y: n.y - 3, w: n.w + 6, h: n.h + 6, color: C.green })));
  } },
  /** 第 63 步：点「运行」（真实出图，先清缓存：Turbo 8 步约 6 秒，进度条在 Anima T2T 上）；产物 Anima/L6_umbrella_00001_ 登记成 l6-a-after；
   *  跑完加临时的 保存图像 从 Painter 的 IMAGE 存一张（Anima/L6_paintertmp）和原图左右拼成 l6-a-before，再经 MaskToImage 从 Painter 的 MASK 存一张算遮罩外像素差；另存 figures-out/l6-front/l6-running-a/ */
  'l6-running-a': { fresh: true, viewport: VP, async run(page) {
    return l6RunShot(page, 'l6-running-a', 62, {
      minProgress: 0.05, free: true, extraIds: [LOAD_ID, PAINTER_ID, EMPTY_ID, GETSIZE_ID, L6_SAVE_ID], tag: 'l6-running-a',
      expect: (api, extra, check) => {
        const bad = [];
        const pl = api[`${L6_SG_ID}:${L6_IN_PATCH}`]?.inputs || {};
        if (pl.name !== PATCH_INPAINT) bad.push(`加载模型补丁 ${JSON.stringify(pl)}`);
        const ap = api[`${L6_SG_ID}:${L6_IN_APPLY}`]?.inputs || {};
        if (ap.strength !== 0.65 || apiSrc(api, `${L6_SG_ID}:${L6_IN_APPLY}`, 'image') !== String(PAINTER_ID) || apiSrc(api, `${L6_SG_ID}:${L6_IN_APPLY}`, 'mask') !== String(PAINTER_ID)) bad.push(`应用 Anima LLLite ${JSON.stringify(ap)}`);
        const ks = api[`${L6_SG_ID}:${L6_IN_KS}`]?.inputs || {};
        if (apiSrc(api, `${L6_SG_ID}:${L6_IN_KS}`, 'latent_image') !== String(EMPTY_ID) || ks.seed !== 42) bad.push(`K采样器 ${JSON.stringify(ks)}`);
        if ((api[`${L6_SG_ID}:20`]?.inputs?.text || '').trim() !== PROMPT_A) bad.push(`正面提示词 ${JSON.stringify(api[`${L6_SG_ID}:20`]?.inputs?.text)}`);
        if (api[`${L6_SG_ID}:43`]?.inputs?.value !== true) bad.push(`开关 ${JSON.stringify(api[`${L6_SG_ID}:43`]?.inputs)}`);
        const pt = api[String(PAINTER_ID)]?.inputs || {};
        if (!/^painter-\d+-\d+\.png/.test(pt.mask || '') || apiSrc(api, PAINTER_ID, 'image') !== String(LOAD_ID)) bad.push(`Painter ${JSON.stringify(pt)}`);
        const el = api[String(EMPTY_ID)]?.inputs || {};
        if (apiSrc(api, EMPTY_ID, 'width') !== String(GETSIZE_ID) || apiSrc(api, EMPTY_ID, 'height') !== String(GETSIZE_ID) || el.batch_size !== 1) bad.push(`空Latent图像 ${JSON.stringify(el)}`);
        if (apiSrc(api, GETSIZE_ID, 'image') !== String(LOAD_ID)) bad.push(`获取图像尺寸 ${JSON.stringify(api[String(GETSIZE_ID)]?.inputs)}`);
        if (api[String(L6_SAVE_ID)]?.inputs?.filename_prefix !== PREFIX_UMBRELLA) bad.push('保存图像 的前缀不是 Anima/L6_umbrella');
        check(/^L6_umbrella_\d+_/);
        return bad;
      },
      after: async ({ extra, check }) => {
        const um = check(/^L6_umbrella_\d+_/);
        saveResult('l6-a-after', um.buf, { prompt: um.texts.prompt, workflow: um.texts.workflow });
        console.log(`\n  l6-a-after ← ${um.file.filename}（${um.size.width}×${um.size.height}）`);
        const img = await saveViaTempL6(page, 62, PAINTER_ID, 0, 'Anima/L6_paintertmp', 'l6-a-before');
        await pairResultL6('l6-a-before', readFileSync(join(INPUT_DIR, 'L0_00001_.png')), img.buf, { prompt: img.texts.prompt, workflow: JSON.stringify(l6Stage(62)) });
        const m = await saveViaTempL6(page, 62, PAINTER_ID, 1, 'Anima/L6_masktmp', null, { viaMask: true });
        const diff = maskDiffL6(join(OUTPUT_DIR, 'Anima', um.file.filename), m.local);
        return { maskDiff: diff };
      },
    });
  } },
  /** 第 64 步：运行之后 预览遮罩 里换成左上角一块白的近景（同一会话里「运行」一次走缓存） */
  'l6-mask-umbrella': { fresh: true, viewport: VP, async run(page) {
    await l6RunShot(page, 'l6-mask-umbrella', 62, { free: false, fast: true, shot: false });
    return maskPreviewShotL6(page, 'l6-mask-umbrella');
  } },
  /** 第 65 步：鼠标放到 图像对比 上左右挪（真实鼠标移动；同一会话里「运行」一次走缓存）：竖线挪到没涂的地方（头发、背景） */
  'l6-compare-a': { fresh: true, viewport: VP, async run(page) {
    await l6RunShot(page, 'l6-compare-a', 62, { free: false, fast: true, shot: false });
    return compareHoverL6(page, 'l6-compare-a', [0.78, 0.25]);
  } },
  /** 第 66 步：实验记录本：「生成扫描」其它变量 两行（一个实验 ID），目的 重绘、分辨率 1024、文件名或目录 Anima/L6_face ~ L6_umbrella，结论 一列手写 */
  'l6-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL6(page, 66);
    return captureLab(page, 'l6-lab-log');
  } },
  /** 第 67 步：点「+ 今日基线」，照着改：模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 写 inpainting-v2 那一句 */
  'l6-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await labL6(page, 67);
    return captureLab(page, 'l6-baseline');
  } },

};

// ---------- 01-01 步骤图：弹层、出图、取景用到的辅助函数（上面的 l0-* 条目引用） ----------
const PLUS = 'button[aria-label="创建空白工作流"]';/** 页面自带的 Unsaved Workflow 之外再点一个「+」（第 1 步的动作）。点完把鼠标挪开，等它的悬停提示消失 */
async function clickPlus(page) {
  const p = await rects(page, `{ plus: P.center(${JSON.stringify(PLUS)}) }`);
  if (!p.plus) throw new Error('顶栏没找到「创建空白工作流」按钮');
  await page.click(p.plus.x, p.plus.y);
  await sleep(700);
  await page.parkMouse(800, 600);
  await sleep(500);
  return p.plus;
}
const TABC = { x: 0, y: 0, width: 900, height: 300 };
/** 双击画布空白处 → 搜索框；返回搜索框的信息（矩形、输入框、结果行） */
async function openSearch(page, at) {
  // 偶尔第一次双击没反应（多半是页面刚收拾完、还没接住事件）：没弹就再双击一次
  for (let attempt = 0; attempt < 3; attempt++) {
    await hideOverlays(page);
    await page.doubleClick(at.x, at.y);
    const hit = await page.call('waitOverlay', '搜索节点|添加节点', attempt === 2 ? 5000 : 1500);
    if (hit) return page.call('searchBox');
    await sleep(500);
  }
  const dbg = DEBUG ? await page.evaluate(`(() => { const el = document.elementFromPoint(${at.x}, ${at.y}); const chain = []; for (let e = el; e && chain.length < 6; e = e.parentElement) chain.push(e.tagName + '.' + String(e.className).slice(0, 50)); return { chain, hidden: (window.__shotHidden || []).map((e) => e.tagName + '.' + String(e.className).slice(0, 40)), popups: window.__shot.overlays().length }; })()`) : null;
  if (DEBUG) { writeFileSync('/tmp/l0-shots/dbg-search.png', await page.capture(null)); console.log(JSON.stringify(dbg)); }
  throw new Error('双击后没有搜索框：' + JSON.stringify(await page.call('overlays')));
}
/** 搜索框的裁剪：四周 60，右边只留 8——再往右是对话框旁边的节点预览卡，截一半更难看 */
const searchClip = (r) => ({ x: Math.round(r.x - 60), y: Math.round(r.y - 60), width: Math.round(r.w + 68), height: Math.round(r.h + 120) });
/** 第 2–3 步的真实保存：Ctrl+S → 输入框里全选着标签名，插入 L0 替换 → 回车（等于点「确认」）。写的是服务端的 workflows/L0.json，调用方负责删 */
async function saveAsL0(page) {
  await clickPlus(page);
  await page.key('s', { ctrl: true });
  const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
  if (!dlg) throw new Error('Ctrl+S 后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(800, 900);
  await page.insertText('L0');
  await sleep(300);
  const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
  if (value !== 'L0') throw new Error(`输入框里是「${value}」，不是 L0`);
  await page.key('Enter');
  await sleep(1200);
  // 「+」的悬停提示会残留几百毫秒，不算弹层
  const left = (await page.call('overlays')).filter((o) => !/创建空白工作流/.test(o.text));
  if (left.length) throw new Error('回车后对话框没关：' + JSON.stringify(left));
}
/** 点种子框右边的按钮，等「自动更新该值」面板出现，返回面板和四项里匹配 re 的那一行（nodeId 默认是 L0 的 K采样器；00-01 传子图节点） */
async function openSeedMenu(page, nodeId = 31) {
  const b = await rects(page, `{ btn: ${valCtrl(nodeId)}, ks: ${N(nodeId)} }`);
  await page.click(b.btn.x + b.btn.w / 2, b.btn.y + b.btn.h / 2);
  const pop = await page.call('waitOverlay', '固定值.*递增值|递增值.*固定值', 4000);
  if (!pop) throw new Error('点按钮后没有看到「自动更新该值」面板：' + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(b.ks.x - 80, b.ks.y + 320);
  return { btn: b.btn, ks: b.ks, popper: pop.rect };
}
const seedRow = (source) => `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const el = [...(w?.querySelectorAll('label') || [])].find((e) => ${source}.test(e.innerText.trim())); return { row: P.rect(el), text: el?.innerText.trim().replace(/\\s+/g, ' ') }; })()`;
/** 种子按钮的模式（fixed / increment / decrement / randomize）。子图节点上没有这个控件，要读它里面 K采样器 的：传 innerId */
const seedMode = (nodeId = 31, innerId = null) => `P.widget(${nodeId}, 'control_after_generate'${innerId != null ? `, ${innerId}` : ''})`;
/** 面板开着时收起它：这个气泡不一定认 Escape，点一下面板外也行。返回还剩的弹层 */
async function closeSeedMenu(page) {
  const open = () => page.evaluate(`!!document.querySelector('[data-reka-popper-content-wrapper]')`);
  if (!(await open())) return [];
  await page.key('Escape'); await sleep(500);
  if (await open()) { await page.mouse('mouseMoved', 300, 820); await sleep(100); await page.click(300, 820); await sleep(500); }
  return page.call('overlays');
}
// ---- 真出图：走前端提交（点「运行」）。前缀 Anima/L0 的产物是 output/Anima/L0_00001_.png（斜杠前是子文件夹，后面是文件名开头） ----
const OUTPUT_DIR = process.env.COMFYUI_OUTPUT_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Shared/output';
const USER_DIR = process.env.COMFYUI_USER_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Installs/ComfyUI/ComfyUI/user/default';
const L0_DIR = join(OUTPUT_DIR, 'Anima');
const isL0 = (name) => /^L0_\d+_\.png$/.test(name);
/** 出图前：队列必须是空的；再清掉执行缓存（不卸模型）。同一张图刚跑过的话，全部节点命中缓存会瞬间完成、没有进度条，保存图像也不落盘 */
async function assertQueueEmpty({ free = true } = {}) {
  const q = await (await fetch(`${COMFY}/queue`)).json();
  if (q.queue_running.length || q.queue_pending.length) throw new Error('队列不空，先等它跑完再出图');
  if (!existsSync(OUTPUT_DIR)) throw new Error(`找不到 ComfyUI 的输出目录 ${OUTPUT_DIR}（用 COMFYUI_OUTPUT_DIR 指定）：l0-output-folder 要按它列文件，先于出图检查`);
  // free 为假时不清缓存（03-04 的路线 B / C / 扫描：底图走缓存，Anima T2T 上没有进度条）
  if (free) await fetch(`${COMFY}/free`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ free_memory: true, unload_models: false }) });
}
/** 点 Run 栏的「运行」，确认进了队列；按钮没提交上去时退回 graphToPrompt + /prompt（提交的内容一样） */
async function clickRun(page) {
  const before = await historyIds();
  const b = await rects(page, `{ run: P.center('button[data-testid=queue-button]') }`);
  if (!b.run) throw new Error('Run 栏没找到「运行」按钮');
  await page.click(b.run.x, b.run.y);
  for (let i = 0; i < 20; i++) {
    await sleep(250);
    const q = await (await fetch(`${COMFY}/queue`)).json();
    if (q.queue_running.length || q.queue_pending.length) return { via: 'button', before };
  }
  console.log('\n  点「运行」5 秒后队列还是空的，改用 graphToPrompt + /prompt 提交（和按钮提交的内容一样）');
  await page.call('queue');
  return { via: 'api', before };
}
const outputFiles = (entry) => Object.values(entry.outputs).flatMap((o) => o.images || []);
/** 第 38–39 步：点「+」新建一张，再把 PNG 拖回画布。拖放走的也是 app.handleFile，这里直接调它；节点位置来自 PNG 里嵌的工作流 */
async function restorePng(page, file) {
  await page.call('cleanUi');
  await clickPlus(page);
  const n = await page.evaluate(`(async () => {
    const r = await app.api.fetchApi(${JSON.stringify(`/view?filename=${encodeURIComponent(file.filename)}&subfolder=${encodeURIComponent(file.subfolder)}&type=output`)});
    const f = new File([await r.blob()], ${JSON.stringify(file.filename)}, { type: 'image/png' });
    await app.handleFile(f);
    return app.graph._nodes.length;
  })()`);
  await sleep(1500);
  await page.call('cleanUi'); await page.call('rightPanel', false); await page.call('deselect');
  await page.call('place', 1, ...ANCHOR); await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(10)}, b: ${N(33)} }`);
  const links = await page.evaluate(`app.graph.links.size`);
  console.log(`\n  PNG 拖回画布：${n} 个节点、${links} 条线`);
  return shot(page, canvasClip(union(r.a, r.b)), 'l0-png-restored');
}
/** 文件列表拼页的公共部分：标题、一段说明、面包屑、一张表（名称 / 修改日期 / 类型 / 大小）。不是文件管理器的截图，按给定内容生成 */
function listingHtml({ title, intro, crumbs, files }) {
  const fmt = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`);
  const p = (n) => String(n).padStart(2, '0');
  const stamp = (ms) => { const d = new Date(ms); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const td = 'padding:12px 18px;border-bottom:1px solid #2a2a2e;';
  const rows = files.map((f) => `<tr>
    <td style="${td}"><svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><rect x="3" y="4" width="18" height="16" rx="2" fill="#6ea8fe"/><path fill="#fff" opacity=".9" d="M8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5 18l4.5-5 3 3 2.5-2.5L19 18z"/></svg><span style="font-size:23px;">${f.name}</span></td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${stamp(f.mtimeMs)}</td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${f.kind || 'PNG 图像'}</td>
    <td style="${td}color:#a9a9b4;font-size:19px;text-align:right;">${fmt(f.size)}</td></tr>`).join('');
  const th = 'padding:10px 18px;border-bottom:1px solid #2a2a2e;text-align:left;font-weight:400;color:#8f8f99;font-size:18px;';
  const crumb = (names, last) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-bottom:none;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">
      <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>${names[0]}</span>${names.slice(1).map((n, i) => `<span style="color:#666;">›</span><span style="${i === names.length - 2 ? 'color:#fff;font-weight:700;' : ''}">${n}</span>`).join('')}</div>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1560px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">${title}</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 24px;line-height:1.6;">${intro}</div>
    ${crumbs ? crumb(crumbs, crumbs[crumbs.length - 1]) : ''}
    <table style="width:100%;border-collapse:collapse;border:1px solid #333;${crumbs ? 'border-radius:0 0 12px 12px;' : 'border-radius:12px;'}background:#1b1b1f;"><tr><th style="${th}">名称</th><th style="${th}">修改日期</th><th style="${th}">类型</th><th style="${th}text-align:right;">大小</th></tr>${rows}</table></div></body></html>`;
}
/** 输出目录 Anima 文件夹里以 L0 开头的文件（01-01 第 37 步） */
function dirListingHtml(files) {
  const code = 'font-family:Consolas,monospace;color:#ffd479;';
  return listingHtml({
    title: '输出目录下的 Anima 文件夹',
    intro: `保存图像 的文件名前缀写的是 <code style="${code}">Anima/L0</code>：斜杠前面是子文件夹，后面是文件名开头。所以图存进了输出目录的 Anima 文件夹，文件名是 <code style="${code}">L0_00001_.png</code>，再出一张序号加一。下面只列 L0 开头的文件。`,
    crumbs: ['输出目录', 'Anima'],
    files,
  });
}

// ---- 拼页与站点自己的页面 ----
/** 模板 A 的拆解图：提示词按组分段框出、标上组名；课文里的提示词是一行，这里只是排版分两排（row1 前半句：画得要多好，row2 后半句：画谁、穿什么、在哪） */
function promptBreakdownHtml() {
  const seg = ([name, color, words]) => `<div style="display:flex;flex-direction:column;align-items:flex-start;gap:6px;"><div style="font-size:17px;font-weight:700;color:${color};letter-spacing:.5px;">${name}</div><div style="font-family:Consolas,'Cascadia Mono',monospace;font-size:25px;line-height:1.3;color:#f2f2f5;background:${color}1f;border:2px solid ${color};border-radius:10px;padding:6px 12px;">${words}</div></div>`;
  const row = (groups) => `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:18px 22px;">${groups.map(seg).join('')}</div>`;
  const row1 = [['质量词', '#7ee2a8', 'masterpiece, best quality'], ['安全等级', '#6ea8fe', 'score_7, safe'], ['年代与分辨率', '#c9b3ff', 'newest, highres']];
  const row2 = [['人数', '#ffc46b', '1girl, solo'], ['外貌', '#ff9cf9', 'long black hair, amber eyes'], ['服饰', '#ff8f8f', 'white sailor dress, hair ribbon'], ['动作与构图', '#8fd3ff', 'standing, looking at viewer, gentle smile, upper body'], ['场景', '#b8e986', 'outdoors, cherry blossoms, wind, sunlight, depth of field']];
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:40px 48px;width:1680px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 6px;">模板 A 的提示词，按组分段</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 28px;line-height:1.6;">逗号隔开一组词。前半句说画得要多好，后半句说画谁、穿什么、在做什么、在哪。整段是一行，照原样贴进去。</div>
    <div style="display:flex;flex-direction:column;gap:30px;padding:30px 32px;border:1px solid #333;border-radius:14px;background:#1b1b1f;">${row(row1)}${row(row2)}</div>
  </div></body></html>`;
}

const SITE = process.env.SITE_URL_LOCAL || 'http://127.0.0.1:4322';
const LAB_URL = `${SITE}/anima-course/tools/lab-log/`;
/** 打开站点上的实验记录本，注入辅助函数，等 React 挂载好；开发模式的工具条藏掉。记录只存在这个临时配置目录的 localStorage 里 */
async function openSite(page) {
  // 上一张真出图的标签页算已修改，不关掉的话导航到站点会被 beforeunload 挡住（和 compose 一样先关）
  await closeWorkflowTabs(page);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(LAB_URL);
  await loaded;
  await page.evaluate(`localStorage.removeItem('anima:lab-log'); true`, { retries: 2, timeoutMs: 15000 });
  const reloaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(LAB_URL);
  await reloaded;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    if (await page.evaluate(`!!document.querySelector('.lab-scan select') && document.querySelectorAll('.lint-summary').length > 0`, { timeoutMs: 10000 }).catch(() => false)) break;
    await sleep(200);
  }
  await sleep(800);
  await page.evaluate(`(() => { document.querySelector('astro-dev-toolbar')?.remove(); const P = ${pageSource()}; window.__shot = P; return true; })()`);
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
}
/** 「生成扫描」：变量用上下方向键选到 variable（下拉默认在 cfg；选项顺序是 模型 / 提示词 / seed / 分辨率 / steps / cfg / …），取值填 values，点「生成扫描」 */
/** 把一个输入框清空：聚焦并全选，按一下退格；写完读回核对，不为空就重试（insertText('') 不会删掉选区） */
async function clearInto(page, sel) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ok = await page.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); el.focus(); el.select?.(); return true; })()`);
    if (!ok) throw new Error(`实验记录本里没找到 ${sel}`);
    await sleep(150);
    await page.key('Backspace');
    await sleep(200);
    const value = await page.evaluate(`document.querySelector(${JSON.stringify(sel)})?.value`);
    if (value === '') return;
    console.log(`\n  ${sel} 清空后还是「${value}」，重试`);
  }
  throw new Error(`${sel} 清不空`);
}
async function labScan(page, variable = 'seed', values = '11, 88, 23') {
  await page.evaluate(`document.querySelector('.lab-scan select').focus(); true`);
  const value = () => page.evaluate(`document.querySelector('.lab-scan select').value`);
  const at = (v) => VARIABLE_KEYS.indexOf(v);
  let variable0 = await value();
  for (let i = 0; i < 9 && variable0 !== variable; i++) {
    await page.key(at(variable) < at(variable0) ? 'ArrowUp' : 'ArrowDown');
    await sleep(150);
    variable0 = await value();
  }
  if (variable0 !== variable) {
    await page.evaluate(`(() => { const s = document.querySelector('.lab-scan select'); s.value = ${JSON.stringify(variable)}; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await sleep(200);
    variable0 = await value();
  }
  if (variable0 !== variable) throw new Error(`变量没选到 ${variable}：${variable0}`);
  const before = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  await typeInto(page, '.lab-scan textarea', values);
  const want = values.split(/[\n,，;；]+/).filter((v) => v.trim()).length; // 取值按换行 / 逗号 / 分号拆（lib/lab-log.ts 的 parseValues）
  // 按钮上的「生成扫描（N 行）」是 React 按输入框里的值算出来的：等它和 want 一致再点（输入框的值刚写进去时 state 可能还没跟上）
  let btn = null, btnText = '';
  for (let i = 0; i < 20; i++) {
    btn = await rects(page, `(() => { const b = P.byText(/^生成扫描/, document.querySelector('.lab-scan'), 'button'); return { btn: P.center(b), text: b?.innerText.replace(/\\s+/g, ' ') }; })()`);
    btnText = btn.text || '';
    if (btn.btn && btnText.includes(`（${want} 行）`)) break;
    await sleep(150);
  }
  if (!btn.btn) throw new Error('没找到「生成扫描」按钮');
  console.log(`\n  点「${btnText}」`);
  const hitEl = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(btn.btn.x)}, ${Math.round(btn.btn.y)}); const b = window.__shot.byText(/^生成扫描/, document.querySelector('.lab-scan'), 'button'); return el ? (el === b || b.contains(el) ? 'button' : el.tagName + '.' + String(el.className).slice(0, 60)) : 'none'; })()`);
  await page.click(btn.btn.x, btn.btn.y);
  await sleep(900);
  let rows = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  if (rows - before !== want && hitEl !== 'button') {
    // 点下去的那一点不是按钮（填过表格之后页面滚过，按钮的位置变了）：按页面里的按钮点一次，和学习者点它一样
    console.log(`\n  （点下去那一点是 ${hitEl}，不是按钮；按页面里的「生成扫描」点一次）`);
    await page.evaluate(`window.__shot.byText(/^生成扫描/, document.querySelector('.lab-scan'), 'button').click(); true`);
    await sleep(900);
    rows = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  }
  if (rows - before !== want) throw new Error(`生成扫描后表里多了 ${rows - before} 行，不是 ${want} 行`);
  await page.parkMouse(1000, 12);
}
/** 实验记录本里变量列的 aria-label（lib/lab-log.ts 的 COLUMNS） */
/** 「生成扫描」变量下拉的选项顺序（lib/lab-log.ts 的 VARIABLE_KEYS：COLUMNS 里 variable 为真的那几列） */
const VARIABLE_KEYS = ['model', 'prompt', 'seed', 'resolution', 'steps', 'cfg', 'sampler', 'denoise', 'other'];
const LAB_VARIABLE_LABEL = { model: '模型 / LoRA（强度）', prompt: '提示词（摘要）', seed: 'seed', resolution: '分辨率', steps: 'steps', cfg: 'cfg', sampler: '采样器 / 调度器', denoise: 'denoise', other: '其它变量' };
/** 把一个输入框的内容替换成 text：聚焦并全选（相当于点进去全选），再用 CDP 输入；写完读回核对，不对就重试 */
async function typeInto(page, sel, text) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ok = await page.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); el.focus(); el.select?.(); return true; })()`);
    if (!ok) throw new Error(`实验记录本里没找到 ${sel}`);
    await sleep(150);
    await page.insertText(text);
    await sleep(200);
    const value = await page.evaluate(`document.querySelector(${JSON.stringify(sel)})?.value`);
    if (value === text) return;
    console.log(`\n  ${sel} 写进去的是「${value}」，不是「${text}」，重试`);
  }
  throw new Error(`${sel} 写不进「${text}」`);
}
/** 「+ 新实验」加一行，四行的 目的 / 结论 / 文件名 手写（rows 里带别的变量列的也填），再点「+ 今日基线」。
 *  结论要写得下输入框的宽度（页面上那一栏不宽） */
const LAB_ROWS = [
  { purpose: '种子对构图的影响', result: '换了构图：人偏左', file: 'Anima/L0' },
  { purpose: '种子对构图的影响', result: '换了构图：正面近景', file: 'Anima/L0' },
  { purpose: '种子对构图的影响', result: '换了构图：侧面半身', file: 'Anima/L0' },
  { purpose: '模板 A 和模板 B 的差别', result: '更像动画截图，光更暖', file: 'Anima/L0', seed: '42', prompt: '模板 B' },
];
async function labFillRows(page, rows = LAB_ROWS, { baseline = true } = {}) {
  const clickToolbar = async (re) => {
    const b = await rects(page, `{ btn: P.center(P.byText(${re}, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error(`工具条上没找到 ${re}`);
    await page.click(b.btn.x, b.btn.y);
    await sleep(500);
  };
  await clickToolbar('/^\\+ 新实验$/');
  for (const [i, row] of rows.entries()) {
    const tr = `.lab-table tbody tr:nth-child(${i + 1})`;
    await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
    await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
    await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
    for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
  }
  if (baseline) await clickToolbar('/^\\+ 今日基线$/');
  await sleep(500);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 40)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  if (st.rows !== rows.length || st.baselines !== (baseline ? 1 : 0) || st.findings.length) throw new Error(`${rows.length} 行加今日基线后的状态不对：` + JSON.stringify(st));
  console.log(`\n  检查结果：${st.text}`);
}
/** 截实验记录本组件。记录表比页面容器（78rem）宽，页面里靠 .table-wrap 横向滚动；为了一次看全，截图时把容器放开到表格的实际宽度（caption 里要说明） */
async function captureLab(page, id) {
  const tw = await page.evaluate(`(() => {
    const s = document.createElement('style'); s.id = '__shot_wide';
    s.textContent = '.page { max-width: none !important; } .lint .table-wrap { overflow: visible !important; } .lint table { width: max-content !important; }';
    document.head.appendChild(s); window.scrollTo(0, 0);
    return document.querySelector('.lab-table')?.scrollWidth || 0;
  })()`);
  const vw = Math.max(1300, Math.ceil(tw) + 200);
  await page.viewport(vw, 1200, 1);
  await sleep(700);
  const m = await rects(page, `{ y: P.domRect('.lab').y, h: P.domRect('.lab').h }`);
  const vh = Math.min(2800, Math.ceil(m.y + m.h + 40));
  await page.viewport(vw, vh, 1);
  await sleep(600);
  await page.evaluate(`window.scrollTo(0, 0); true`);
  const r = await rects(page, `{ lab: P.domRect('.lab') }`);
  await page.parkMouse(Math.round(vw / 2), 12);
  const x = Math.max(0, r.lab.x - 24), y = Math.max(0, r.lab.y - 24);
  return page.capture({ x, y, width: Math.min(vw - x, r.lab.w + 48), height: Math.min(vh - y, r.lab.h + 48) }, id);
}

/** 练习：只改一个值再运行；截 K采样器 的参数栏和 保存图像 里新出的图（extraId：再加一张整幅画布） */async function rerunShot(page, id, values, { extraId, focus = [31, 33] } = {}) {
  await assertQueueEmpty();
  await stage(page, l0All(values), 'L0');
  await page.call('place', 1, ...ANCHOR);
  await page.call('nextFrame');
  const run = await clickRun(page);
  if (run.via !== 'button') console.log('\n  提交方式：graphToPrompt + /prompt');
  lastPage = page;
  const entry = await waitHistory(run.before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  await page.call('cleanUi'); await page.call('deselect'); await page.call('nextFrame');
  const r = await rects(page, `{ first: ${N(10)}, last: ${N(33)}, focus: [${focus.map((id) => N(id)).join(', ')}] }`);
  const png = await shot(page, cropAround(union(...r.focus), { pad: 80, minW: 900, minH: 600 }, VP_WIDE), id);
  const extra = {};
  if (extraId) extra[extraId] = await shot(page, canvasClip(union(r.first, r.last)), extraId);
  return { png, extra };
}
const KS_SEED = (seed) => [seed, 'fixed', 30, 4, 'euler', 'simple', 1];

// ---------- 00-01 步骤图（setup-*）的辅助函数 ----------
/** 官方模板 image_anima_base_v1 里的节点 id：子图、分辨率选择器 */
const SUB = 90, RES = 91;
/** 子图里的 K采样器（种子和「自动更新该值」模式真正所在的地方） */
const KS_IN_SUB = 76;
/** 从模板浏览里加载之后，标签页叫模板的文件名 */
const TPL_TAB = 'image_anima_base_v1';
const TPL_CARD = `[data-testid="template-workflow-${TPL_TAB}"]`;
const WAN_CARD = '[data-testid="template-workflow-video_wan_animate2"]';
const SIDE_SETTINGS = 'button[aria-label^="设置 (Ctrl"]';
const SIDE_TEMPLATES = 'button[aria-label="模板"]';
const NODES2_SWITCH = 'button[id="Comfy.VueNodes.Enabled"]';
/** 模板自带的种子（官方模板 JSON 里 K采样器 的值） */
const TPL_SEED = 755918130909406;
/** 课文第 13 步代码块里的全文：和模板里 positive_prompt 的一字不差，写成一行 */
const TPL_PROMPT = 'Anime monochrome cyberpunk front portrait, male figure, sleek skin with delicate mechanical lines, piercing glowing eyes, partial exposed metallic mecha components and light cables, sharp domineering cool style, textured anime brushwork, faint circuit background, high contrast chiaroscuro lighting, immersive cinematic shadows, ultra fine details, 8K high-def render, futuristic dystopian mood';
/** 学习者第一次加载模板时还没下的四个文件：三个模型 + 子图里 Turbo 开关用的 LoRA。各在哪个加载器的下拉列表里，见 hideModelsFromFrontend */
const MISSING_FILES = [['UNETLoader', 'unet_name', 'anima-base-v1.0.safetensors'], ['CLIPLoader', 'clip_name', 'qwen_3_06b_base.safetensors'], ['VAELoader', 'vae_name', 'qwen_image_vae.safetensors'], ['LoraLoaderModelOnly', 'lora_name', 'anima-turbo-lora-v0.2.safetensors']];
/** 视口里画布的区域：左侧栏 56 宽、标签栏 44 高之外，连同 Run 栏和右上角 */
const wholeCanvasClip = (vw, vh) => ({ x: 56, y: 44, width: vw - 56, height: vh - 44 });
/** 整幅画布的裁剪框（收紧版）：从左侧栏右缘 / 标签栏下缘起，到 P.fit 返回的节点包围盒再留 50（模板的四样东西、子图内部的 17 个节点都用它，底下不留一大块空画布） */
const innerClip = (fit, [vw, vh] = VP_L1) => {
  const x = Math.max(56, Math.floor(fit.x - 40));
  return { x, y: 44, width: Math.min(vw - x, Math.ceil(fit.w + 80)), height: clamp(Math.ceil(fit.y + fit.h + 50) - 44, 300, vh - 44) };
};
/** 子图近景的摆位：scale 1，子图左上角落在 (560, 150)；分辨率选择器 在它左下、保存图像 在右 */
const SUB_ANCHOR = [[0, 130], [560, 150]];
/** 两个官方仓库：模型卡（三个模型文件在 split_files 下的三个子文件夹里）和 LoRA 仓库（Turbo LoRA 在根目录；模型卡里没有 LoRA） */
const HF_BASE = 'https://huggingface.co/circlestone-labs/Anima';
const HF_LORAS = 'https://huggingface.co/circlestone-labs/Anima-Official-LoRAs';
/** 要下的四个文件各在哪：仓库地址、仓库内目录（空串是根目录）、文件名、列表上给它的一句话 */
const HF_FILES = [
  { base: HF_BASE, folder: 'split_files/diffusion_models', file: 'anima-base-v1.0.safetensors', tag: '主模型' },
  { base: HF_BASE, folder: 'split_files/text_encoders', file: 'qwen_3_06b_base.safetensors', tag: '文本编码器' },
  { base: HF_BASE, folder: 'split_files/vae', file: 'qwen_image_vae.safetensors', tag: 'VAE' },
  { base: HF_LORAS, folder: '', file: 'anima-turbo-lora-v0.2.safetensors', tag: 'Turbo LoRA，子图里 turbo_lora 用的' },
];

// ---- 第一次加载（缺模型）的复现：拦下 /object_info，把四个文件从加载器的下拉列表里拿掉 ----
/** 改 /object_info 的响应：四个加载器的下拉列表里去掉那四个文件名。前端按「下拉里没有这个值」判定缺模型，文件名还是真的 */
const hideModelsFromFrontend = (info) => {
  for (const [node, key, file] of MISSING_FILES) {
    const combo = info[node]?.input?.required?.[key];
    if (!Array.isArray(combo?.[0])) throw new Error(`/object_info 里没有 ${node}.${key} 的下拉列表`);
    combo[0] = combo[0].filter((name) => name !== file);
  }
};
/** FIGURES 的 before 钩子：fresh() 重新打开页面之前开始拦截 */
async function hideModels(page) {
  page.__stopIntercept = await page.interceptJson('*/object_info*', hideModelsFromFrontend);
}
/** FIGURES 的 after 钩子：撤掉拦截 */
async function restoreModels(page) {
  await page.__stopIntercept?.();
  page.__stopIntercept = null;
}
/** 摆一张模板加载后的画面（标签页叫 image_anima_base_v1，画布上四样东西放进画布区域）。
 *  keepToasts：留着顶部「发现 N 个问题」的提示条，并走快路（它只活四五秒，P.load 的几段等待加上等任务队列浮层挂载会把它耗掉） */
async function stageTemplate(page, { keepToasts = false, panel = false, fit = true } = {}) {
  const loaded = await page.call('load', await fetchTemplate(), TPL_TAB, keepToasts);
  if (keepToasts) await page.call('cleanUi', true);
  else await hideOverlays(page);
  await page.call('rightPanel', panel);
  if (fit) await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
  await page.call('deselect');
  await page.call('nextFrame');
  return loaded;
}
/** 模板加载后页面上的几样东西：子图节点、它上面的「问题」角标、顶部的提示条、子图里四个加载器填的文件名 */
const templateRects = (page) => rects(page, `(() => {
  const n = P.nodeEl(${SUB});
  const badge = n ? [...n.querySelectorAll('span, div')].find((e) => e.children.length === 0 && (e.innerText || '').trim() === '问题') : null;
  // 提示条：从「查看详情」按钮往上找到同时写着「发现 N 个问题」的那一层（它的 class 名随版本变，不靠它）
  const detail = [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === '查看详情');
  let toast = detail; while (toast && !/发现\\s*\\d+\\s*个问题/.test((toast.innerText || '').replace(/\\s+/g, ' ')) && toast !== document.body) toast = toast.parentElement;
  if (toast === document.body || !detail) toast = null;
  return { sub: P.nodeRect(${SUB}), badge: P.rect(badge), toast: P.rect(toast), toastText: (toast?.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 80), missing: ['unet_name', 'clip_name', 'vae_name', 'lora_name'].map((name) => P.widget(${SUB}, name)), tabs: P.tabs() };
})()`);
/** 右侧面板的「问题」页：标签是否选中、面板文字、「下载」和「在画布上定位节点」按钮各几个 */
const templateIssuePage = `(() => {
  const tab = [...document.querySelectorAll('[role=tab]')].find((e) => e.innerText.trim() === '问题');
  let panel = tab; while (panel && panel.getBoundingClientRect().height < 400) panel = panel.parentElement;
  const labeled = (re) => [...(panel?.querySelectorAll('button[aria-label]') || [])].filter((e) => re.test(e.getAttribute('aria-label'))).length;
  return { tab: P.rect(tab), tabState: tab?.getAttribute('data-state'), panel: P.rect(panel), text: (panel?.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 900), downloadButtons: labeled(/^下载 /), locateButtons: labeled(/^在画布上定位节点$/) };
})()`;
/** 把辅助函数注入当前页面（导航到模型卡这类站外页面之后 window.__shot 就没了） */
async function inject(page) {
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
}

// ---- 侧栏按钮弹出的整屏对话框（设置页、模板浏览）----
/** 点侧栏的一个按钮（CDP 点击），等它弹出的对话框出现。返回对话框和搜索框的矩形 */
async function openSidebarDialog(page, buttonSel, dialogRe) {
  const b = await rects(page, `{ btn: P.center(${JSON.stringify(buttonSel)}) }`);
  if (!b.btn) throw new Error(`侧栏没找到按钮 ${buttonSel}`);
  await page.click(b.btn.x, b.btn.y);
  const dlg = await page.call('waitOverlay', dialogRe, 6000);
  if (!dlg) throw new Error(`点 ${buttonSel} 后没有弹出对话框：` + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(b.btn.x + 300, b.btn.y - 200);
  const r = await rects(page, `({ dlg: P.rect([...document.querySelectorAll('[role=dialog]')].find((d) => d.getBoundingClientRect().width > 1000)), input: P.rect(document.querySelector('[role=dialog] input')) })`);
  if (!r.dlg || !r.input) throw new Error('对话框里没找到搜索框');
  return { dlg: { x: r.dlg.x, y: r.dlg.y, width: r.dlg.w, height: r.dlg.h }, input: r.input };
}
/** 在对话框的搜索框里输 text（CDP：点一下输入框再插字），等输入框里的值就是它 */
async function typeInDialogSearch(page, text) {
  const r = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')) })`);
  await page.click(r.input.x + r.input.w / 2, r.input.y + r.input.h / 2);
  await page.insertText(text);
  const t0 = Date.now();
  while (Date.now() - t0 < 5000) {
    const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    if (value === text) return value;
    await sleep(200);
  }
  throw new Error(`对话框搜索框里不是「${text}」`);
}

// ---- 设置页 ----
/** 只在页面里把「现代节点设计（Nodes 2.0）」的开关画成关着的样子（作者机器上它是开着的，而这是服务端设置，不能点）：
 *  加一条样式把轨道换成页面上另一个关着的开关的轨道色、滑块挪回左边。改 data-state 会被前端重新渲染时改回来，样式不会；resetUi 会撤掉它。
 *  要在搜索之前调：搜过之后页面上就没有别的关着的开关可参照了 */
async function styleNodes2SwitchOff(page) {
  const found = await page.evaluate(`(() => {
    const off = document.querySelector('button[role=switch][data-state=unchecked] > span');
    const track = off ? getComputedStyle(off).backgroundColor : 'rgb(63, 63, 70)';
    const st = document.createElement('style'); st.id = '__shot_nodes2_off';
    st.textContent = 'button[id="Comfy.VueNodes.Enabled"] > span { background: ' + track + ' !important; } button[id="Comfy.VueNodes.Enabled"] > span > span { transform: none !important; }';
    document.head.appendChild(st);
    return !!off;
  })()`);
  if (!found) console.log('\n  （设置页上没找到别的关着的开关，轨道色用了默认值）');
  await sleep(400);
  await page.call('nextFrame');
}
/** Escape 关掉设置页，确认弹层为空 */
async function closeSettings(page) {
  await page.key('Escape');
  await sleep(600);
  // 鼠标还停在「设置」上会带出它的悬停提示（“设置 (Ctrl + ,)”），挪开再查
  await page.parkMouse(800, 700);
  await sleep(300);
  const left = (await page.call('overlays')).filter((o) => !/^设置 \(Ctrl/.test(o.text));
  if (left.length) throw new Error('Escape 后设置页没关：' + JSON.stringify(left));
}

// ---- 模板浏览 ----
/** 在模板浏览的搜索框里输 text（CDP），等 Anima Base v1 那张卡出现。返回搜索框、那张卡、Wan Animate 那张卡的矩形 */
async function searchTemplates(page, text) {
  await typeInDialogSearch(page, text);
  // 等那张卡出现（弹层文字摘要只有前 160 字，等不到它）
  const t0 = Date.now();
  while (!(await page.evaluate(`!!document.querySelector(${JSON.stringify(TPL_CARD)})`, { timeoutMs: 10000 }).catch(() => false))) {
    if (Date.now() - t0 > 8000) throw new Error(`搜索框里输「${text}」后没有看到 Anima Base v1：` + JSON.stringify((await page.call('overlays')).map((o) => o.text.slice(0, 80))));
    await sleep(300);
  }
  await sleep(600);
  const c = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')), card: P.domRect(${JSON.stringify(TPL_CARD)}), cardText: (document.querySelector(${JSON.stringify(TPL_CARD)})?.innerText || '').trim().replace(/\\s+/g, ' '), wan: P.domRect(${JSON.stringify(WAN_CARD)}), wanText: (document.querySelector(${JSON.stringify(WAN_CARD)})?.innerText || '').trim().replace(/\\s+/g, ' '), cards: [...document.querySelectorAll('[data-testid^="template-workflow-"]')].map((e) => (e.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 30)) })`);
  if (!c.card || !/Anima Base v1/.test(c.cardText)) throw new Error('结果里没有 Anima Base v1 那张卡：' + JSON.stringify(c.cards));
  if (!c.wan || !/Wan Animate/.test(c.wanText)) throw new Error('结果里没有混进 Wan Animate：' + JSON.stringify(c.cards));
  return c;
}
/** 关掉模板浏览对话框：Escape；还开着就点「关闭对话框」 */
async function closeTemplates(page) {
  await page.key('Escape');
  await sleep(600);
  await page.parkMouse(800, 700);
  await sleep(300);
  // 「模板」按钮的悬停提示会残留几百毫秒，不算弹层
  const left = (await page.call('overlays')).filter((o) => o.text !== '模板');
  if (left.length) throw new Error('模板浏览对话框没关干净：' + JSON.stringify(left));
}
/** 和学习者一样从模板浏览里加载 Anima Base v1：点「模板」→ 搜 Anima → 点那张卡。页面自带的 Unsaved Workflow 标签页留着（学习者那里也在） */
async function loadTemplateViaBrowser(page) {
  await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
  await searchTemplates(page, 'Anima');
  const c = await rects(page, `{ card: P.center(${JSON.stringify(TPL_CARD)}) }`);
  await page.click(c.card.x, c.card.y);
  let tabs = [];
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    tabs = await page.call('tabs');
    if (tabs.includes(TPL_TAB) && (await page.evaluate(`app.graph._nodes.length`)) === 4) break;
  }
  if (!tabs.includes(TPL_TAB)) throw new Error('点那张卡之后没有加载模板：' + JSON.stringify(tabs));
  await sleep(1000);
  const left = (await page.call('overlays')).filter((o) => !/个问题/.test(o.text));
  if (left.length) throw new Error('加载后还有弹层：' + JSON.stringify(left));
  return tabs;
}
/** 在种子按钮的「自动更新该值」面板里点一项（固定值 / 递增值 / 递减值 / 随机值），再把面板收起 */
async function selectSeedMode(page, nodeId, name) {
  await openSeedMenu(page, nodeId);
  const row = await rects(page, seedRow(`/^${name}/`));
  if (!row.row) throw new Error(`面板里没有「${name}」`);
  await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
  await sleep(700);
  await closeSeedMenu(page);
}

// ---- 模型卡页面与目录树（拼页） ----
/** 仓库文件列表的截图：从面包屑那一行起到列表底部，要下的那一行框出、下载图标旁一个小箭头。
 *  loc = { base, folder, file }：folder 是仓库内目录（split_files/diffusion_models），空串是根目录。
 *  页面 20 秒没载入就再导一次（模型卡在境外，偶尔卡） */
async function shotHfFolder(page, { base, folder, file }) {
  const hasRow = () => page.evaluate(`document.readyState === 'complete' && [...document.querySelectorAll('li')].some((li) => (li.innerText || '').trim().startsWith(${JSON.stringify(file)}) && li.getBoundingClientRect().height < 80)`, { timeoutMs: 10000 }).catch(() => false);
  const url = `${base}/tree/main${folder ? '/' + folder : ''}`;
  // 面包屑那一行：子文件夹写的是最末一级目录名，仓库根目录写的是仓库名
  const crumb = folder.split('/').pop() || new URL(base).pathname.split('/').pop();
  const shotId = `setup-download-files-${folder.split('/').pop() || 'root'}`;
  // 上一张（setup-missing）点过「查看详情」的标签页算已修改，不关掉的话导航到站外会被 beforeunload 挡住
  await closeWorkflowTabs(page);
  let ok = false;
  for (let attempt = 0; attempt < 2 && !ok; attempt++) {
    const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
    await page.navigate(url);
    await Promise.race([loaded, sleep(20000)]);
    const t0 = Date.now();
    while (!(ok = await hasRow()) && Date.now() - t0 < 20000) await sleep(400);
    if (!ok) console.log(`\n  （模型卡 ${crumb} 20 秒没载入${attempt ? '' : '，再导一次'}）`);
  }
  if (!ok) throw new Error(`仓库页面没载入 ${crumb}（${url}）`);
  await inject(page);
  await sleep(1500);
  const r = await rects(page, `(() => {
    const row = [...document.querySelectorAll('li')].find((li) => (li.innerText || '').trim().startsWith(${JSON.stringify(file)}) && li.getBoundingClientRect().height < 80);
    const dl = row?.querySelector('a[href*="/resolve/main/"][href$="download=true"], a[download], button[aria-label*=ownload]');
    const head = [...document.querySelectorAll('header')].find((h) => (h.innerText || '').includes(${JSON.stringify(crumb)}));
    const list = row?.parentElement;
    return { row: P.rect(row), dl: P.rect(dl), head: P.rect(head), list: P.rect(list), text: (row?.innerText || '').replace(/\\s+/g, ' ').slice(0, 120), vw: innerWidth };
  })()`);
  if (!r.row || !r.head || !r.list) throw new Error(`仓库 ${crumb} 的列表里没找到 ${file}：` + JSON.stringify(r));
  console.log(`\n  ${crumb}: ${r.text}`);
  const clip = { x: r.head.x, y: r.head.y - 4, width: r.head.w, height: r.list.bottom - r.head.y + 8 };
  return shot(page, clip, shotId, [
    { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
    // 下载图标右边紧挨着提交信息那一栏，放大块标签会盖住字；用一个小箭头圆点
    pinBeside(r.dl, '⬇', C.amber, 'right'),
  ]);
}
/** 四张列表拼成一页（浅色，像网页）：三个模型文件在模型卡的子文件夹里，Turbo LoRA 在另一个仓库的根目录 */
function hfFilesHtml(panels) {
  const img = (png, w) => `<img src="data:image/png;base64,${png.toString('base64')}" style="display:block;width:${w}px;height:auto;border:1px solid #d0d0d8;border-radius:10px;">`;
  const cap = (t) => `<div style="font-size:20px;color:#333;margin:16px 0 8px;font-weight:700;">${t}</div>`;
  const repo = (base) => base.split('/').pop();
  const where = (p) => (p.folder ? `${repo(p.base)} › ${p.folder.replaceAll('/', ' › ')}：下载 ${p.file}（${p.tag}）` : `${repo(p.base)}（根目录）：下载 ${p.file}（${p.tag}）`);
  return `<!doctype html><html><body style="margin:0;background:#fff;color:#111;font-family:'Microsoft YaHei','PingFang SC',system-ui,sans-serif;"><div id="root" style="padding:32px 36px;width:1320px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 8px;">两个官方仓库的文件列表：要下的四个文件各在哪一行</div>
    <div style="font-size:20px;color:#444;margin:0 0 12px;line-height:1.6;">三个模型文件在模型卡 huggingface.co/circlestone-labs/Anima：点「Files and versions」，进 <code>split_files</code>，再进下面三个文件夹。第四个在另一个官方仓库 circlestone-labs/Anima-Official-LoRAs，打开就是文件列表。每一行右边的下载图标（箭头标出）就是下载，框出的是要下的那一个；diffusion_models 里别的版本（aesthetic、preview、turbo）和 LoRA 仓库里的 v0.1、anima-rl 都不要。</div>
    ${panels.map((p) => `${cap(where(p))}${img(p.png, 1248)}`).join('\n')}
  </div></body></html>`;
}
/** 模型目录的目录树（示意图，不是截图）：ComfyUI-Shared\models 下四个文件夹各放哪个文件 */
function modelDirsHtml() {
  const mono = `font-family:Consolas,'Cascadia Mono',monospace;`;
  const code = `${mono}color:#ffd479;`;
  const folder = (name) => `<span style="color:#ffc46b;">📁</span> <span style="${mono}font-size:26px;color:#f2f2f5;">${name}</span>`;
  const file = (name, tag, color) => `<span style="color:#cfcfd8;">└─</span> <span style="color:#a9a9b4;">📄</span> <span style="${mono}font-size:26px;color:${color};background:${color}1f;border:2px solid ${color};border-radius:8px;padding:2px 10px;white-space:nowrap;">${name}</span> <span style="font-size:22px;color:#d6d6dd;margin-left:22px;">${tag}</span>`;
  const line = (html, pad = 0) => `<div style="display:flex;align-items:center;gap:14px;padding:9px 0 9px ${pad}px;">${html}</div>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1320px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">模型目录：ComfyUI-Shared\\models 下各放哪个文件</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 22px;line-height:1.6;">桌面版默认在 <code style="${code}">%LOCALAPPDATA%\\Comfy-Desktop\\ComfyUI-Shared\\models\\</code>；装的时候改过位置，就在你选的那个目录里的 <code style="${code}">ComfyUI-Shared\\models\\</code>。把下载文件夹里的四个文件各挪进下面的文件夹。这是画出来的示意图，不是截图。</div>
    <div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">
      <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>ComfyUI-Shared</span><span style="color:#666;">›</span><span style="color:#fff;font-weight:700;">models</span>
    </div>
    <div style="border:1px solid #333;border-top:none;border-radius:0 0 12px 12px;background:#1b1b1f;padding:10px 24px 16px;">
      ${line(folder('diffusion_models'))}${line(file('anima-base-v1.0.safetensors', '主模型，负责画画', C.blue), 44)}
      ${line(folder('text_encoders'))}${line(file('qwen_3_06b_base.safetensors', '文本编码器，负责读提示词', C.green), 44)}
      ${line(folder('vae'))}${line(file('qwen_image_vae.safetensors', 'VAE，在压缩小图和能看的图之间转换', C.pink), 44)}
      ${line(folder('loras'))}${line(file('anima-turbo-lora-v0.2.safetensors', 'LoRA，子图里 Turbo 开关用的；不开开关，但文件要在', C.amber), 44)}
    </div>
    <div style="font-size:20px;color:#b5b5c0;margin:22px 0 0;line-height:1.6;">三个文件不放 <code style="${code}">checkpoints</code>：Anima 是拆分模型，三个文件各有各的文件夹和加载器。</div>
  </div></body></html>`;
}

// ---- 真出图：等进度、比像素、把产物拖回画布 ----
/** 等这次运行的采样进度走到 min（0–1）以上再返回：刚开跑时节点顶部那条蓝条只有几个像素宽 */
async function waitProgress(page, min) {
  const t0 = Date.now();
  while (Date.now() - t0 < 180000 && (await page.evaluate(`window.__shotProgress`)) < min) await sleep(150);
  return page.evaluate(`window.__shotProgress`);
}
/** Run 栏此刻显示「1 个活动任务」 */
async function assertOneActiveTask(page) {
  const text = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText || ''`);
  if (!/1 个活动任务/.test(text)) throw new Error(`Run 栏没显示「1 个活动任务」：「${text.replace(/\s+/g, ' ')}」`);
}
/** 解一张 8 位 RGB / RGBA、非隔行的 PNG，返回像素缓冲（只给 samePixels 比对用，别的格式直接报错） */
function decodePng(buf) {
  let p = 8, w, h, depth, color, interlace;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = color === 6 ? 4 : color === 2 ? 3 : 0;
  if (!bpp || depth !== 8 || interlace !== 0) throw new Error('只支持 8 位 RGB / RGBA、非隔行的 PNG');
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp, out = Buffer.alloc(h * stride), zero = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : zero, cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
  }
  return { w, h, bpp, data: out };
}
/** 两张 PNG 的像素是否逐字节相同（尺寸、通道数不同直接算不同；办法同票 04，那里用的是 sharp） */
function samePixels(fileA, fileB) {
  try {
    const a = decodePng(readFileSync(fileA)), b = decodePng(readFileSync(fileB));
    return a.w === b.w && a.h === b.h && a.bpp === b.bpp && a.data.equals(b.data);
  } catch (e) {
    console.log(`\n  （像素比对没做成：${e.message}）`);
    return null;
  }
}
/** 把产物复制到 Windows 临时目录、改成学习者第一次出图的文件名 Anima_00001_.png（拖放事件带的是浏览器所在机器上的路径，标签页名跟着文件名走） */
function dragCopy(file) {
  const winTemp = execSync('cmd.exe /c echo %TEMP%', { encoding: 'utf8', cwd: '/mnt/c' }).trim();
  const dirWin = `${winTemp}\\anima-course-shots-drag`;
  const dirWsl = winToWsl(dirWin);
  mkdirSync(dirWsl, { recursive: true });
  const name = 'Anima_00001_.png';
  copyFileSync(file, join(dirWsl, name));
  return { winPath: `${dirWin}\\${name}`, dirWsl, name };
}
/** 把 PNG 拖到画布上（Input.dispatchDragEvent，页面收到的是 isTrusted 的 drop，和从资源管理器拖放同一条路径）：多出以文件名命名的标签页
 *  （名字去掉 .png，Anima_00001_.png 的标签页叫 Anima_00001_），工作流原样还原。截整屏，新标签页框出 */
async function dragPngBack(page, { winPath, name }) {
  await page.call('cleanUi');
  const tabName = name.replace(/\.png$/, '');
  await page.dropFiles([winPath], 800, 520);
  let tabs = [];
  for (let i = 0; i < 24; i++) { tabs = await page.call('tabs'); if (tabs.includes(tabName)) break; await sleep(500); }
  if (!tabs.includes(tabName)) throw new Error(`拖 PNG 后没有出现 ${tabName} 标签页：${JSON.stringify(tabs)}`);
  await sleep(1500);
  const st = await rects(page, `({ nodes: app.graph._nodes.length, seed: P.widget(${SUB}, 'seed'), prompt: String(P.widget(${SUB}, 'text') || '').slice(0, 30) })`);
  if (st.nodes !== 4 || st.seed !== TPL_SEED || !st.prompt.startsWith('Anime monochrome')) throw new Error('拖回画布后的工作流不对：' + JSON.stringify(st));
  await page.call('cleanUi'); await page.call('rightPanel', false); await page.call('deselect');
  await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
  await page.parkMouse(700, 960);
  const r = await rects(page, `({ tab: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => (b.innerText || '').trim() === ${JSON.stringify(tabName)})) })`);
  if (!r.tab) throw new Error(`顶栏没找到 ${tabName} 标签页`);
  console.log(`\n  PNG 拖回画布：${st.nodes} 个节点，标签页 ${JSON.stringify(tabs)}`);
  return shot(page, null, 'setup-png-restored', [{ kind: 'box', x: r.tab.x - 4, y: -1, w: r.tab.w + 8, h: 40, color: C.green }]);
}

// ---------- 01-02 步骤图的辅助函数（上面的 l1-* 条目引用） ----------
const l1Node = (s) => {
  const input = ([name, type, label, widget]) => ({ localized_name: label, name, type, ...(widget ? { widget: { name: widget } } : {}), link: null });
  const inputs = [];
  if (s.switch) inputs.push(input(['on_false', '*', '为假时']), input(['on_true', '*', '为真时']), input(['switch', 'BOOLEAN', '切换', 'switch']));
  for (const i of s.inputs || []) inputs.push(input(i));
  if (s.toggle) inputs.push(input([...s.toggle, s.toggle[0]]));
  return {
    id: s.id, type: s.type, pos: [...s.pos], size: [...s.size], flags: {}, order: 0, mode: 0, inputs,
    outputs: (s.switch ? [['output', '*', '输出']] : s.outputs || []).map(([name, type, label]) => ({ localized_name: label, name, type, links: [] })),
    properties: { 'Node name for S&R': s.type }, widgets_values: [...s.widgets], ...(s.key === 'rs' ? { showAdvanced: true } : {}),
  };
};
/** 让各节点的 inputs[].link / outputs[].links 和 links 数组对齐；切换 的端口类型跟着连线走 */
function syncLinks(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) if (o.links) o.links = [];
  }
  const swType = Object.fromEntries(L1_NEW.filter((s) => s.switch).map((s) => [s.id, s.switch]));
  for (const [id, o, os, t, ts, type] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) continue;
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
    if (swType[a.id]) a.outputs[os].type = swType[a.id];
    if (swType[b.id]) b.inputs[ts].type = type;
  }
}
/** 01-02 的 L1 全图：L0 的 9 个 + 10 个新的。moved：K采样器 那三个挪过；rsAdvanced：分辨率选择器 点过「显示高级输入」；
 *  bool：总开关的开合；strength：LoRA 的 模型强度；ratio：宽高比 */
function l1All({ moved = true, rsAdvanced = true, rsMultiple = 16, bool = false, strength = 1, ratio = '1:1 (Square)', prefix = 'Anima/L1' } = {}) {
  const wf = l0All({ prompts: PROMPTS.negative, prefix });
  if (moved) for (const n of wf.nodes) if (n.type in L1_SHIFT) n.pos[0] += L1_SHIFT[n.type];
  for (const s of L1_NEW) wf.nodes.push(l1Node(s));
  const by = (key) => wf.nodes.find((n) => n.id === L1_ID[key]);
  by('rs').widgets_values = [ratio, 1, rsMultiple];
  if (!rsAdvanced) delete by('rs').showAdvanced;
  by('lora').widgets_values = [TURBO_LORA, strength];
  by('bool').widgets_values = [bool];
  wf.links = [...wf.links, ...L1_LINKS.map((l) => [...l])];
  return wf;
}
/** L1 在某一步的样子：upTo 是加到第几个新节点（L1_NEW 的 key，null 表示还没加），links 是已连的新连线（默认全连）；第 3 条旧线在 15 连上时自动去掉 */
function l1Stage({ upTo = 'bool', links = L1_LINKS.map((l) => l[0]), ...opts } = {}) {
  const at = upTo == null ? -1 : L1_NEW.findIndex((s) => s.key === upTo);
  if (at < -1) throw new Error(`l1Stage：不认识 ${upTo}`);
  const keep = [...L0_UP_TO.all, ...L1_NEW.slice(0, at + 1).map((s) => s.id)];
  const drop = [...L1_LINKS.map((l) => l[0]).filter((id) => !links.includes(id)), ...(links.includes(15) ? [3] : [])];
  const wf = pick(l1All(opts), keep, { dropLinks: drop });
  syncLinks(wf);
  return wf;
}
/** 整幅画布：2800 宽的视口，scale 0.9，固定锚点（各张之间节点不跳）。返回 { all: 全部节点在视口里的矩形, ...rectExpr 读到的 } */
async function l1Canvas(page, wf, name, rectExpr, { scale = 0.9, anchor = L1_ANCHOR } = {}) {
  await stage(page, wf, name);
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return P.rectOf(b); })()`);
  return { all, ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框：从左侧栏右缘 / 标签栏下缘起，到最下面的节点再留 70（Run 栏完整入镜；高度至少到 700） */
const l1Clip = (r) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: VP_L1[0] - CANVAS_MIN.x, height: Math.min(VP_L1[1] - CANVAS_MIN.y, Math.max(700, r.all.y + r.all.h + 70) - CANVAS_MIN.y) });
/** 几个节点的近景（没有标注的） */
async function closeUpShot(page, id, wf, nodeIds, { anchor, pad = 100 } = {}) {
  const { clip } = await closeUp(page, wf, 'L1', `({ ${nodeIds.map((n, i) => `n${i}: ${N(n)}`).join(', ')} })`, { anchor, pad });
  return shot(page, clip, id);
}
/** 点一下 布尔值 的开关（真实点击）：from 是点之前的状态 */
async function toggleBoolShot(page, id, from) {
  const wf = l1Stage({ upTo: 'bool', bool: from });
  const { r } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.bool)}, sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]') })`, { anchor: [[820, 600], [300, 300]] });
  if (!r.sw) throw new Error('布尔值 节点上没有开关');
  await page.click(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h / 2);
  await sleep(600);
  const after = await rects(page, `({ value: P.widget(${L1_ID.bool}, 'value'), state: document.querySelector('[data-node-id="${L1_ID.bool}"] button[role=switch]')?.getAttribute('data-state'), sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]') })`);
  if (after.value !== !from || after.state !== (from ? 'unchecked' : 'checked')) throw new Error('点开关后状态不对：' + JSON.stringify(after));
  const left = await settle(page, r.node.x - 200, r.node.y + 260);
  if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
  const clip = cropAround(r.node, { pad: 120, minW: 900, minH: 600 }, VP);
  return shot(page, clip, id, [{ kind: 'box', x: after.sw.x - 3, y: after.sw.y - 3, w: after.sw.w + 6, h: after.sw.h + 6, color: C.green }, pinBeside(after.sw, '①', C.green, 'right')]);
}
/** Turbo / Full 两张参照：figures-out/l1-turbo-vs-full 的 .api.json 去掉标签和拼图，两路各接一个 保存图像 跑一次。产物前缀 Anima_course/t10-ref，拷回来就删 */
async function ensureTurboFullRefs() {
  if (existsSync(join(REFS_DIR, 'turbo.png')) && existsSync(join(REFS_DIR, 'full.png'))) return;
  mkdirSync(REFS_DIR, { recursive: true });
  await assertQueueEmpty();
  const api = JSON.parse(readFileSync(join(ROOT, 'figures-out', 'l1-turbo-vs-full', 'l1-turbo-vs-full.api.json'), 'utf8'));
  const keep = Object.fromEntries(Object.entries(api).filter(([k]) => !['140', '141', '160', '170', '180'].includes(k)));
  keep['180'] = { class_type: 'SaveImage', inputs: { images: ['101', 0], filename_prefix: 'Anima_course/t10-ref/turbo' } };
  keep['181'] = { class_type: 'SaveImage', inputs: { images: ['103', 0], filename_prefix: 'Anima_course/t10-ref/full' } };
  const before = await historyIds();
  process.stdout.write('\n  出 Turbo / Full 两张参照（约 40 秒）… ');
  const res = await fetch(`${COMFY}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: keep }) });
  const text = await res.text();
  if (!res.ok) throw new Error(`参照 POST /prompt → HTTP ${res.status}：${text.slice(0, 300)}`);
  lastPage = null;
  const entry = await waitHistory(before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  for (const f of files) {
    const name = /^turbo/.test(f.filename) ? 'turbo.png' : 'full.png';
    copyFileSync(join(OUTPUT_DIR, ...f.subfolder.replace(/\\/g, '/').split('/'), f.filename), join(REFS_DIR, name));
  }
  rmSync(join(OUTPUT_DIR, 'Anima_course', 't10-ref'), { recursive: true, force: true });
  console.log(`${files.map((f) => f.filename).join(', ')} → ${REFS_DIR}`);
}
/** 一张 PNG 缩到 512×512 之后和页尾拼图（l1-turbo-vs-full / l1-lora-strength，格子 512）的某一格比平均差：只做粗核，逐字节比要走 ref */
async function compositeDiff(png, compositeId, cell) {
  try {
    const { default: sharp } = await import('sharp');
    const cellBuf = await sharp(join(ROOT, 'figures-out', compositeId, readdirSync(join(ROOT, 'figures-out', compositeId)).find((n) => n.endsWith('.png'))))
      .extract({ left: cell * 516, top: 0, width: 512, height: 512 }).raw().toBuffer({ resolveWithObject: true });
    const mine = await sharp(png).resize(512, 512, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    if (mine.info.channels !== cellBuf.info.channels) return 'channels';
    let sum = 0, n = 0;
    for (let y = 40; y < 512; y++) for (let x = 0; x < 512; x++) for (let c = 0; c < 3; c++) { const i = (y * 512 + x) * mine.info.channels + c; sum += Math.abs(mine.data[i] - cellBuf.data[i]); n++; }
    return +(sum / n).toFixed(2);
  } catch (e) { return `没比成：${e.message}`; }
}
/** 这一轮真出图的产物（output/Anima/L1_0000N_.png），每张拍完就删；主流程最后列一遍 */
const l1Products = [];
/** 真出图：摆好 L1（values 传给 l1Stage），点 Run 栏「运行」，进度条出来时截一张（progressId 为假时不截），跑完把产物读进来当 resultId（resultId 为假时不存），
 *  和参照逐字节比（ref；Turbo / Full 的参照缺了现出），或和页尾拼图的格子粗核（composite / cell），再调 after（在画布上补截一张，比如 2:3 那张的界面），
 *  最后删掉产物。产物是 output/Anima/L1_0000N_.png */
async function l1RunShot(page, id, values, { resultId = id, ref = null, composite = null, cell = 0, progressId = id, minProgress = 0.4, after = null } = {}) {
  await assertQueueEmpty();
  if (ref && ref.startsWith(REFS_DIR)) await ensureTurboFullRefs();
  await stage(page, l1Stage({ upTo: 'bool', ...values }), 'L1');
  await page.call('place', 0.9, ...L1_ANCHOR);
  await page.call('nextFrame');
  await settle(page, 1400, 1000);
  await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  let png = null;
  if (progressId) {
    await waitProgress(page, minProgress);
    await assertOneActiveTask(page);
    // 一开跑任务队列浮层又会挂出来（01-01 的 l0-running 也是等它出来再藏），截之前再藏一次
    await hideOverlays(page, 1500);
    await page.call('nextFrame');
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: ${N(31)} }`);
    png = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks), { pad: 90, minW: 900, minH: 600 }, VP_L1), progressId);
  }
  const entry = await waitHistory(run.before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  if (!/^L1_\d+_\.png$/.test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/L1_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  } else if (composite) {
    compare = await compositeDiff(local, composite, cell);
    console.log(`\n  和页尾 ${composite} 第 ${cell + 1} 格缩到 512 后的平均差：${compare}`);
  }
  if (after) png = await after({ local, file });
  const out = after || !resultId ? null : readFileSync(local);
  rmSync(local);
  l1Products.push(`${file.subfolder}/${file.filename}`);
  return { png, extra: resultId && !after && resultId !== progressId ? { [resultId]: out } : {}, compare };
}
/** 几张 PNG 左右拼成一张（各自按原尺寸，中间留 gap 像素，底色和画布一样） */
async function stitchH(bufs, gap = 24) {
  const { default: sharp } = await import('sharp');
  const metas = await Promise.all(bufs.map((b) => sharp(b).metadata()));
  const h = Math.max(...metas.map((m) => m.height)), w = metas.reduce((a, m) => a + m.width, 0) + gap * (bufs.length - 1);
  let x = 0;
  const composite = bufs.map((b, i) => { const c = { input: b, left: x, top: Math.round((h - metas[i].height) / 2) }; x += metas[i].width + gap; return c; });
  return sharp({ create: { width: w, height: h, channels: 3, background: '#141414' } }).composite(composite).png().toBuffer();
}

// ---- 走真实路径的几张用到的：侧栏「工作流」、标签页右键菜单、进子图、面包屑、关标签页 ----
/** 打开侧栏「工作流」面板（开着就不点） */
async function openWorkflowPanel(page) {
  if (await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`)) return;
  const b = await rects(page, `{ btn: P.center(${JSON.stringify(SIDE_WORKFLOWS)}) }`);
  if (!b.btn) throw new Error('侧栏没找到「工作流」按钮');
  await page.click(b.btn.x, b.btn.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`, { timeoutMs: 8000 }).catch(() => false))) {
    if (Date.now() - t0 > 8000) throw new Error('侧栏「工作流」面板 8 秒没出现');
    await sleep(200);
  }
  await page.parkMouse(700, 900);
}
/** 点面板列表里的一个工作流，等它成为当前标签页 */
async function clickWorkflowRow(page, name, nodes = 9) {
  const row = await rects(page, `{ row: P.workflowRow(${JSON.stringify(name)}) }`);
  if (!row.row) throw new Error(`侧栏「工作流」列表里没有 ${name}`);
  await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
  const t0 = Date.now();
  let st;
  while (Date.now() - t0 < 15000) {
    st = await page.evaluate(`JSON.stringify({ path: app.extensionManager.workflow.activeWorkflow?.path || '', nodes: app.graph._nodes.length })`).then(JSON.parse);
    if (st.path.endsWith(`/${name}.json`) && st.nodes === nodes) break;
    await sleep(300);
  }
  if (!st?.path.endsWith(`/${name}.json`)) throw new Error(`点列表里的 ${name} 后没打开它：${JSON.stringify(st)}`);
  await sleep(800);
  return st;
}
/** 像学习者一样从侧栏「工作流」打开上一课存的 L0，再收起面板 */
async function openL0FromSidebar(page) {
  await hideOverlays(page);
  await page.call('rightPanel', false);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'L0');
  const x = await rects(page, `{ x: P.center('[data-testid=workflows-sidebar] [data-testid=sidebar-close-button]') }`);
  if (x.x) { await page.click(x.x.x, x.x.y); await sleep(500); }
  await page.parkMouse(800, 700);
}
/** 在标签页上点右键，等菜单出来。返回标签页、菜单、「另存为」那一项的矩形 */
async function openTabMenu(page, name) {
  const tab = await rects(page, `{ tab: P.tabRect(${JSON.stringify(name)}) }`);
  if (!tab.tab) throw new Error(`顶栏没有叫 ${name} 的标签页`);
  await page.rightClick(tab.tab.x + tab.tab.w / 2, tab.tab.y + tab.tab.h / 2);
  const menu = await page.call('waitOverlay', '^\\[role=menu\\].*另存为', 5000);
  if (!menu) throw new Error(`在 ${name} 标签页上点右键后没有菜单：` + JSON.stringify(await page.call('overlays')));
  const item = await rects(page, `(() => { const m = document.querySelector('[role=menu]'); const els = [...m.querySelectorAll('[role=menuitem], button, div, span')].filter((e) => (e.innerText || '').trim() === '另存为' && e.getBoundingClientRect().height > 12 && e.getBoundingClientRect().height < 40); const el = els.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return { item: P.rect(el) }; })()`);
  if (!item.item) throw new Error('菜单里没有「另存为」');
  return { tab: tab.tab, menu: menu.rect, item: item.item };
}
/** 点菜单里文字匹配正则（传源码串）的那一项，等菜单收起 */
async function clickMenuItem(page, source) {
  const item = await rects(page, `(() => { const m = document.querySelector('[role=menu]'); const re = new RegExp(${JSON.stringify(source)}); const els = [...m.querySelectorAll('[role=menuitem], button, div, span')].filter((e) => re.test((e.innerText || '').trim()) && e.getBoundingClientRect().height > 12 && e.getBoundingClientRect().height < 40); const el = els.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return el ? P.rect(el) : null; })()`);
  if (!item) throw new Error(`菜单里没有 /${source}/`);
  await page.click(item.x + item.w / 2, item.y + item.h / 2);
  await sleep(600);
}
/** 点标签页右边的 ×，等「保存更改？」对话框出来（载入时自动适配视图就算改过，所以模板那张标签页一定会问）。返回对话框和「仍然关闭」的矩形 */
async function closeTabForDialog(page, name) {
  const b = await rects(page, `(() => { const t = [...document.querySelectorAll('[data-testid=workflow-tab]')].find((t) => (t.innerText || '').trim().startsWith(${JSON.stringify(name)})); const b = t?.querySelector('[data-testid=close-workflow-button]')?.getBoundingClientRect(); return b ? { x: b.left, y: b.top, w: b.width, h: b.height } : null; })()`);
  if (!b) throw new Error(`顶栏没有 ${name} 标签页的 ×`);
  await page.click(b.x + b.w / 2, b.y + b.h / 2);
  const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存更改', 5000);
  if (!dlg) throw new Error(`关 ${name} 标签页时没有「保存更改？」对话框：` + JSON.stringify(await page.call('overlays')));
  const keep = await rects(page, `(() => { const b = [...document.querySelectorAll('[role=dialog] button')].find((b) => /^仍然关闭$/.test((b.innerText || '').trim())); return b ? P.rect(b) : null; })()`);
  if (!keep) throw new Error('对话框里没有「仍然关闭」');
  return { dlg: dlg.rect, keep };
}
/** 点子图节点最底下一栏的「进入子图」（双击进不去：双击标题是改名，双击里面的文本框是选字） */
async function enterSubgraphByButton(page) {
  const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${SUB}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
  if (!b) throw new Error('子图节点底部没有「进入子图」');
  await page.click(b.x, b.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) { if (Date.now() - t0 > 8000) throw new Error('点「进入子图」8 秒后还在外层'); await sleep(200); }
  await sleep(1000);
  await page.parkMouse(2600, 1050);
}
/** 点面包屑的第一段（标签页名 image_anima_base_v1）回到外层 */
async function clickBreadcrumbRoot(page) {
  const b = await rects(page, `{ b: P.center('[data-testid=subgraph-breadcrumb-item-root]') }`);
  if (!b.b) throw new Error('顶栏没有面包屑');
  await page.click(b.b.x, b.b.y);
  const t0 = Date.now();
  while (await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`)) { if (Date.now() - t0 > 8000) throw new Error('点面包屑 8 秒后还在子图里'); await sleep(200); }
  await sleep(800);
  await page.parkMouse(800, 700);
}
/** 01-02 的实验记录本：生成扫描的变量选 模型 / LoRA（强度）、取值 1.0, 0.8, 0.7，再加 2:3 那一行和今日基线 */
const LAB_ROWS_L1 = [
  { purpose: 'Turbo LoRA 强度', result: '1.0：细节最干净', file: 'Anima/L1' },
  { purpose: 'Turbo LoRA 强度', result: '0.8：线条略松，颜色微暖', file: 'Anima/L1' },
  { purpose: 'Turbo LoRA 强度', result: '0.7：画面更花，速度一样', file: 'Anima/L1' },
  { purpose: '2:3 竖图的构图', result: '改成竖构图，人物占满', file: 'Anima/L1', resolution: '832×1248', model: 'Turbo 1.0' },
];

// ---------- 02-01 步骤图的辅助函数（上面的 l2-* 条目引用；各步的工作流状态在 l2-stage.mjs） ----------
/** 把 nodeIds（图坐标包围盒，含标题栏）的中心摆到视口中心偏 shift 处 */
async function centerOn(page, nodeIds, { scale = 1, vw = VP, shift = [0, 0] } = {}) {
  const c = await page.evaluate(`(() => { const g = app.graph; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const id of ${JSON.stringify(nodeIds)}) { const n = g._nodes.find((n) => String(n.id) === String(id)); if (!n) throw new Error('画布上没有节点 ' + id); x0 = Math.min(x0, n.pos[0]); y0 = Math.min(y0, n.pos[1] - 30); x1 = Math.max(x1, n.pos[0] + Math.max(n.size[0], 225)); y1 = Math.max(y1, n.pos[1] + n.size[1] + 10); } return [(x0 + x1) / 2, (y0 + y1) / 2]; })()`);
  await page.call('place', scale, c, [vw[0] / 2 + shift[0], vw[1] / 2 + shift[1]]);
  await page.call('nextFrame');
}
/** 载入后前端会把焦点落在最后一个节点的最后一个控件上（带出焦点圈和光标），节点挂好之后再拿开一次（stage 里那次在节点挂载之前，不一定扑得到） */
async function blurWidget(page) {
  // 焦点落在数字框上时它的文字是全选的（载入后前端把焦点放在最后一个控件上）：先把选区收成光标再拿开焦点，免得框里留着蓝色的高亮
  await page.evaluate(`(() => { const a = document.activeElement; if (a && a !== document.body && a !== document.documentElement && typeof a.blur === 'function') { try { if (a.selectionStart != null && a.selectionStart !== a.selectionEnd) a.setSelectionRange(a.value.length, a.value.length); } catch { /* 不是文字框 */ } a.blur(); } return true; })()`);
  await page.call('nextFrame');
}
/** 02-01 的近景：摆好画面，把 nodeIds 的中心摆到视口中心（scale 默认 1），再按 rectExpr 读矩形、裁剪。02-01 的新节点散在四处（布尔值 / VAE解码 / 空Latent图像 / K采样器 下面），不手写锚点 */
async function focus(page, wf, name, nodeIds, rectExpr, { scale = 1, pad = 100, minW = 900, minH = 600, vw = VP, panel = false, shift = [0, 0] } = {}) {
  await stage(page, wf, name, { panel });
  await centerOn(page, nodeIds, { scale, vw, shift });
  await blurWidget(page);
  const r = await rects(page, rectExpr);
  return { r, clip: cropAround(union(...flatten(r)), { pad, minW, minH }, vw) };
}
/** 两个端口之间的连线（02-01）：按两个节点的图坐标跨度定缩放（放得下就 scale 1）。编号 ① 在输出圆点外、② 在输入圆点外，用圆点的实际颜色；
 *  两个节点挨得近时编号斜着错开。pins 传了就用它（多标一个新多出来的口） */
async function linkShotL2(page, id, wf, outKey, inKey, { vw = VP, pad = 90, extraIds = [], extra = {}, pins = null, name = 'L2' } = {}) {
  await stage(page, wf, name);
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const span = await page.evaluate(`(() => { const g = app.graph; const a = g._nodes.find((n) => String(n.id) === '${o}'), b = g._nodes.find((n) => String(n.id) === '${t}'); const ns = [a, b${extraIds.map((i) => `, g._nodes.find((n) => String(n.id) === '${i}')`).join('')}]; const x0 = Math.min(...ns.map((n) => n.pos[0])), x1 = Math.max(...ns.map((n) => n.pos[0] + Math.max(n.size[0], 225))), y0 = Math.min(...ns.map((n) => n.pos[1] - 30)), y1 = Math.max(...ns.map((n) => n.pos[1] + n.size[1] + 10)); return [x1 - x0, y1 - y0]; })()`);
  const scale = Math.min(1, (vw[0] - 320) / Math.max(700, span[0]), (vw[1] - 160) / Math.max(400, span[1]));
  await centerOn(page, [o, t, ...extraIds], { scale, vw, shift: [0, 40] });
  await blurWidget(page);
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}, ${Object.entries(extra).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
  const color = await page.call('slotColor', outKey) || await page.call('typeColor', '*');
  const ps = (pins ? pins(r, color) : null) || (r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')]);
  return shot(page, cropAround(union(...flatten(r)), { pad, minW: 900, minH: 600 }, vw), id, ps);
}
/** 整幅画布：2900 宽的视口，scale 0.7，固定锚点。返回 { all: 全部节点在视口里的矩形, ...rectExpr 读到的 } */
async function l2Canvas(page, wf, name, rectExpr) {
  await stage(page, wf, name);
  await page.call('place', L2_SCALE, ...L2_ANCHOR);
  await page.call('nextFrame');
  await blurWidget(page);
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return P.rectOf(b); })()`);
  return { all, ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框：从左侧栏右缘 / 标签栏下缘起，宽到最右的节点再留 60，高到最下面的节点再留 70（Run 栏完整入镜；至少 760） */
const l2Clip = (r) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(VP_L2[0], Math.ceil(r.all.x + r.all.w + 60)) - CANVAS_MIN.x, height: Math.min(VP_L2[1], Math.max(760, r.all.y + r.all.h + 70)) - CANVAS_MIN.y });
/** 两张近景左右拼（一张图里看两处离得远的变化：批量大小 与 列数、两支 K采样器） */
const stitchPair = (a, b) => stitchH([a, b], 24);

// ---- 走真实路径：学习者的 L1.json（和练习前的 L2.json）放进服务端 workflows/，拍完删 ----
const learnerL1 = () => ({ ...structuredClone(L1_LEARNER), extra: { ds: { scale: 0.4618423064076361, offset: [650.2559915555557, 588.3187111111109] } } });
/** 课文第 96 步之后学习者 Ctrl+S 存下的 L2（给 l2-tab-label 用：那时 L2 的标签页开着） */
const learnerL2 = () => ({ ...l2Stage(96), extra: { ds: { scale: 0.42, offset: [380, 520] } } });
const L2_SERVER_FILES = ['L1.json', 'L2.json', 'L2_label.json'];
/** FIGURES 的 before 钩子：放学习者的 L1.json（withL2 时连 L2.json）。用户本来就有这几个文件就不拍 */
async function installL1Files({ withL2 = false } = {}) {
  const before = await listWorkflows();
  const clash = L2_SERVER_FILES.filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  writeFileSync(join(USER_DIR, 'workflows', 'L1.json'), JSON.stringify(learnerL1()));
  if (withL2) writeFileSync(join(USER_DIR, 'workflows', 'L2.json'), JSON.stringify(learnerL2()));
}
async function installL1() { await installL1Files(); }
async function installL1L2() { await installL1Files({ withL2: true }); }
/** after 钩子：删掉放进去的和「另存为」写出来的，核对列表回到开跑前 */
async function removeL1() {
  for (const f of L2_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
/** 像学习者一样从侧栏「工作流」打开上一课存的 L1（19 个节点），再收起面板 */
async function openL1FromSidebar(page, name = 'L1', nodes = 19) {
  await hideOverlays(page);
  await page.call('rightPanel', false);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, name, nodes);
  const x = await rects(page, `{ x: P.center('[data-testid=workflows-sidebar] [data-testid=sidebar-close-button]') }`);
  if (x.x) { await page.click(x.x.x, x.x.y); await sleep(500); }
  await page.parkMouse(800, 700);
}
/** 在标签页上点右键「另存为」，输入 to、回车（真实的另存为，会写服务端 workflows/<to>.json） */
async function saveAsTab(page, from, to) {
  await openTabMenu(page, from);
  await clickMenuItem(page, '^另存为$');
  if (!(await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000))) throw new Error(`点「另存为」后没有保存对话框（${from} → ${to}）`);
  await page.parkMouse(800, 900);
  await page.insertText(to);
  await sleep(300);
  const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
  if (value !== to) throw new Error(`输入框里是「${value}」，不是 ${to}`);
  await page.key('Enter');
  await sleep(1500);
}
/** 第 1 步 / 第 97 步：点侧栏「工作流」之后再点列表里的 L1，面板留着不收。返回面板、那一行、画布包围盒 */
async function openL1PanelShot(page, { nodes = 19, name = 'L1' } = {}) {
  await tidy(page);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, name, nodes);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow(${JSON.stringify(name)}), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length }; })()`);
  if (!new RegExp(`${name}\\.json$`).test(r.active || '') || r.nodes !== nodes || !r.row || !r.panel?.w) throw new Error(`点列表里的 ${name} 后画布不是上一课的 ${nodes} 个节点：` + JSON.stringify(r));
  return r;
}

// ---- 拔线（真实拖动）：按住接着线的输入圆点拖到空白处松手 ----
/** 从 nodeId 的第 inputSlot 个输入圆点拖到空白处松手，弹出搜索框。during：松手前（线头跟着鼠标）调一次。返回输入圆点、搜索框的矩形 */
async function unplugDrag(page, nodeId, inputSlot, blank, { during = null } = {}) {
  const dot = (await rects(page, `{ d: ${S(`${nodeId}-in-${inputSlot}`)} }`)).d;
  if (!dot) throw new Error(`找不到 ${nodeId}-in-${inputSlot} 的输入圆点`);
  await page.drag({ x: dot.x + 4, y: dot.y + 4 }, blank, { steps: 20, hold: 500, hook: during });
  const hit = await page.call('waitOverlay', '搜索节点', 5000);
  if (!hit) throw new Error('拔线松手后没有弹出「搜索节点」搜索框：' + JSON.stringify(await page.call('overlays')));
  await sleep(300);
  const sb = await page.call('searchBox');
  // 鼠标挪到搜索框左下方（不压着任何结果行），等两帧
  await page.parkMouse(sb.rect.x + 40, sb.rect.y + sb.rect.h - 30);
  await page.call('nextFrame');
  return { dot, search: sb.rect };
}
/** 拔线之后按 Esc：搜索框没了、那条线也没了 */
async function escapeSearch(page, { linksBefore, nodeId, inputSlot }) {
  await page.key('Escape');
  await sleep(600);
  const st = await page.evaluate(`JSON.stringify({ overlays: window.__shot.overlays().length, links: app.graph.links.size, link: app.graph._nodes.find((n) => String(n.id) === '${nodeId}').inputs[${inputSlot}].link })`).then(JSON.parse);
  if (st.overlays || st.link != null || st.links !== linksBefore - 1) throw new Error(`按 Esc 后的状态不对（搜索框 / 连线数 / 那条线）：${JSON.stringify(st)}`);
  await page.parkMouse(800, 600);
  return st;
}
/** 把列表拖到一个控件行上（控件变成输入口，真实拖动）。返回松手后的矩形 */
async function dragToWidget(page, outKey, nodeId, widgetName) {
  const r = await rects(page, `(() => { const el = P.nodeEl(${nodeId})?.querySelector('[data-widget-name="${widgetName}"]'); return { out: ${S(outKey)}, row: P.rect(el), ctrl: P.rect(el?.querySelector('input, textarea, button[role=combobox]')) }; })()`);
  if (!r.out || !r.ctrl) throw new Error(`找不到 ${outKey} 或 ${nodeId} 的「${widgetName}」控件`);
  const before = await page.evaluate(`app.graph.links.size`);
  await page.drag({ x: r.out.x + 4, y: r.out.y + 4 }, { x: r.ctrl.x + r.ctrl.w / 2, y: r.ctrl.y + r.ctrl.h / 2 }, { steps: 24, hold: 700, hook: DEBUG ? async () => {
    const d = await page.evaluate(`(() => { const x = ${r.ctrl.x + r.ctrl.w / 2}, y = ${r.ctrl.y + r.ctrl.h / 2}; const el = document.elementFromPoint(x, y); const chain = []; for (let e = el; e && chain.length < 6; e = e.parentElement) chain.push(e.tagName + '[' + (e.getAttribute('data-widget-name') || e.getAttribute('data-testid') || '') + ']'); return { chain, dot: !!document.querySelector('[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] [data-testid=slot-dot]'), ov: window.__shot.overlays().map((o) => o.text.slice(0, 30)), links: app.graph.links.size }; })()`);
    console.log(`\n  [dragToWidget 拖动中] ${JSON.stringify(d)}`);
    writeFileSync('/tmp/l3-drag-full.png', await page.capture(null));
  } : null });
  await sleep(600);
  const after = await rects(page, `(() => { const el = P.nodeEl(${nodeId})?.querySelector('[data-widget-name="${widgetName}"]'); const dot = el?.querySelector('[data-testid=slot-dot]'); const key = dot?.getAttribute('data-slot-key') || null; return { inn: key ? P.slotRect(key.split('-')[0], key) : null, key, links: app.graph.links.size, combo: !!P.nodeEl(${nodeId})?.querySelector('[data-widget-name="${widgetName}"] button[role=combobox]'), value: P.nodeEl(${nodeId})?.querySelector('[data-widget-name="${widgetName}"] input')?.value ?? null, widgetNames: [...P.nodeEl(${nodeId}).querySelectorAll('[data-widget-name]')].map((e) => e.getAttribute('data-widget-name')) }; })()`);
  if (after.links !== before + 1) throw new Error(`拖到「${widgetName}」上松手后连线数是 ${after.links}，不是 ${before + 1}`);
  if (!after.inn) throw new Error(`拖到「${widgetName}」上松手后那一行左边没有出现输入圆点：${JSON.stringify(after)}`);
  return after;
}

// ---- 真出图：摆好某一步的 L2，点 Run 栏「运行」，进度条出来时截一张；产物存成 resultId ----
/** 删产物：Windows 那边写完文件后句柄要晚一点才放开（2026-12-01 实测刚跑完就删报 EACCES），隔半秒再试，最多 20 次 */
async function removeProduct(local) {
  for (let i = 0; ; i++) {
    try { rmSync(local, { force: true }); return; } catch (e) { if (i >= 20) throw new Error(`产物 ${local} 删不掉：${e.message}`); await sleep(500); }
  }
}
/** 这一轮真出图的产物（output/Anima/L2_0000N_.png、L2_label_0000N_.png），每张拍完就删；主流程最后列一遍 */
const l2Products = [];
/** PNG 里的文字块（tEXt / iTXt）：ComfyUI 存图时嵌的 prompt 与 workflow */
function pngTexts(buf) {
  const out = {};
  let p = 8;
  while (p + 8 <= buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8);
    if (type === 'tEXt' || type === 'iTXt') {
      const data = buf.subarray(p + 8, p + 8 + len), z = data.indexOf(0);
      const key = data.toString('latin1', 0, z);
      if (type === 'tEXt') out[key] = data.toString('latin1', z + 1);
      else { const flag = data[z + 1]; const t0 = data.indexOf(0, z + 3), t1 = data.indexOf(0, t0 + 1); if (flag) throw new Error('iTXt 是压缩的，这里没解'); out[key] = data.toString('utf8', t1 + 1); }
    }
    if (type === 'IEND') break;
    p += 12 + len;
  }
  return out;
}
/** 真出图：state 是摆画面用的工作流（l2Stage / l2LabelStage 的结果），name 是标签页名，prefix 是产物文件名的开头（L2 / L2_label）。
 *  进度条到 minProgress 截一张（progressId）；跑完把产物读进来当 resultId，并在 figures-out/<resultId>/ 留一份 PNG 加 .api.json（前端嵌在 PNG 里的 prompt，
 *  embed_all.py 要用）和 .workflow.json；ref 给了就逐字节比。产物拍完删 */
async function l2RunShot(page, id, state, name, prefix, { resultId = id, progressId = id, minProgress = 0.4, ref = null, after = null, extraNodes = [] } = {}) {
  await assertQueueEmpty();
  await stage(page, state, name);
  await page.call('place', L2_SCALE, ...L2_ANCHOR);
  await page.call('nextFrame');
  await settle(page, 1400, 1100);
  await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  let png = null;
  if (progressId) {
    await waitProgress(page, minProgress);
    await assertOneActiveTask(page);
    await hideOverlays(page, 1500);
    await page.call('nextFrame');
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: ${N(31)}, more: [${extraNodes.map((n) => N(n)).join(', ')}] }`);
    png = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks, ...st.more.filter(Boolean)), { pad: 90, minW: 900, minH: 600 }, VP_L2), progressId);
  }
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  if (!new RegExp(`^${prefix}_\\d+_\\.png$`).test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/${prefix}_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  }
  if (after) png = await after({ local, file });
  const out = readFileSync(local);
  if (resultId) {
    const texts = pngTexts(out);
    mkdirSync(join(ROOT, 'figures-out', resultId), { recursive: true });
    writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}_00001_.png`), out);
    if (texts.prompt) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.api.json`), texts.prompt);
    if (texts.workflow) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.workflow.json`), texts.workflow);
    console.log(`\n  产物已存 figures-out/${resultId}/（PNG ${pngSize(out).width}×${pngSize(out).height}，嵌 ${Object.keys(texts).join(' / ')}）`);
  }
  await removeProduct(local);
  l2Products.push(`${file.subfolder}/${file.filename}`);
  return { png, compare, file: `${file.subfolder}/${file.filename}` };
}
// ---- 实验记录本（02-01 的五张是逐张累积的：后面的图里有前面的行） ----
const LAB_ROWS_L2_CFG = [
  { purpose: 'cfg 一维扫描', result: '3：偏淡，发色弱', cfg: '3' }, { purpose: 'cfg 一维扫描', result: '3.5：柔和，可用', cfg: '3.5' }, { purpose: 'cfg 一维扫描', result: '4：默认，均衡', cfg: '4' },
  { purpose: 'cfg 一维扫描', result: '4.5：颜色略浓', cfg: '4.5' }, { purpose: 'cfg 一维扫描', result: '5：线条发硬', cfg: '5' }, { purpose: 'cfg 一维扫描', result: '6：烧了，过饱和', cfg: '6' },
].map((r) => ({ ...r, file: 'Anima/L2' }));
/** 滚回页面顶上，让实验记录本的工具条回到视口里（先等上一步的平滑滚动走完） */
async function scrollToToolbar(page) {
  await sleep(1200);
  await page.evaluate(`window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); true`);
  await sleep(600);
}

/** 课文第 27 → 32 → 71 → 95 → 116 步的实验记录本，upto 之前的都填上：cfg 六行（生成扫描）、cfg × 种子 一行、采样器六行（生成扫描）、steps 五行 + 调度器六行、今日基线 */
async function labL2(page, upto) {
  await openSite(page);
  const fill = async (from, rows) => {
    for (const [i, row] of rows.entries()) {
      const tr = `.lab-table tbody tr:nth-child(${from + i + 1})`;
      await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
      await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
      await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
      for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
    }
  };
  /** 点 n 次「+ 新实验」，每次等表里多出一行（新行带闪动动画，按钮位置会挪，每次都重新读） */
  /** 点 n 次「+ 新实验」，每次等表里多出一行（新行带闪动动画，按钮位置会挪，每次都重新读）。填过下面几行之后页面滚下去了，工具条在视口外面：
   *  先等上一步的平滑滚动走完（站点开着 CSS 平滑滚动，约 0.8 秒，没走完就 scrollTo 会被动画滚回去），再滚回顶上读它的位置 */
  const addRows = async (n) => {
    for (let k = 0; k < n; k++) {
      const before = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
      await scrollToToolbar(page);
      const btn = await rects(page, `{ btn: P.center(P.byText(/^\\+ 新实验$/, document.querySelector('.lint-toolbar'), 'button')) }`);
      if (!btn.btn) throw new Error('工具条上没找到「+ 新实验」');
      await page.click(btn.btn.x, btn.btn.y);
      let rows = before;
      for (let t = 0; t < 20 && rows === before; t++) { await sleep(250); rows = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`); }
      if (rows !== before + 1) throw new Error(`点「+ 新实验」（${JSON.stringify(btn.btn)}）后表里是 ${rows} 行，不是 ${before + 1} 行；视口 ${JSON.stringify(await page.evaluate('({ sx: scrollX, sy: scrollY, w: innerWidth, h: innerHeight })'))}`);
    }
  };
  // 第 27 步：cfg 六行
  await labScan(page, 'cfg', '3, 3.5, 4, 4.5, 5, 6');
  await fill(0, LAB_ROWS_L2_CFG);
  let rows = 6;
  if (upto >= 32) {
    // 第 32 步：+ 新实验 一行 cfg × 种子
    await addRows(1);
    await fill(rows, [{ purpose: 'cfg × 种子', result: '4 对四个种子都稳，选 4', seed: '42（批量 4）', cfg: '4', file: 'Anima/L2' }]);
    rows += 1;
  }
  if (upto >= 71) {
    // 第 71 步：采样器六行（生成扫描，采样器 / 调度器）
    await labScan(page, 'sampler', 'euler / simple, er_sde / simple, euler_ancestral / simple, dpmpp_2m_sde_gpu / simple, res_multistep / simple, uni_pc / simple');
    await fill(rows, [
      { purpose: '采样器对照', result: 'euler：干净，选它', sampler: 'euler / simple' }, { purpose: '采样器对照', result: 'er_sde：头发更乱', sampler: 'er_sde / simple' },
      { purpose: '采样器对照', result: 'euler_ancestral：动势大', sampler: 'euler_ancestral / simple' }, { purpose: '采样器对照', result: 'dpmpp_2m_sde_gpu：介于两者', sampler: 'dpmpp_2m_sde_gpu / simple' },
      { purpose: '采样器对照', result: 'res_multistep：接近 euler', sampler: 'res_multistep / simple' }, { purpose: '采样器对照', result: 'uni_pc：接近 euler', sampler: 'uni_pc / simple' },
    ].map((r) => ({ ...r, file: 'Anima/L2' })));
    rows += 6;
  }
  if (upto >= 95) {
    // 第 96 步：steps 五行（生成扫描）+ 调度器六行（+ 新实验）
    await labScan(page, 'steps', '10, 20, 30, 40, 50');
    await fill(rows, [
      { purpose: 'steps 对照', result: '10：没画完', steps: '10' }, { purpose: 'steps 对照', result: '20：细节没长好', steps: '20' }, { purpose: 'steps 对照', result: '30：够了', steps: '30' },
      { purpose: 'steps 对照', result: '40：和 30 分不出', steps: '40' }, { purpose: 'steps 对照', result: '50：和 30 分不出', steps: '50' },
    ].map((r) => ({ ...r, file: 'Anima/L2' })));
    rows += 5;
    await addRows(6);
    await fill(rows, ['simple', 'sgm_uniform', 'karras', 'beta', 'ddim_uniform', 'normal'].map((s) => ({ purpose: '调度器对照', result: s === 'simple' ? 'simple：和别的分不出，留着' : s === 'karras' ? 'karras：发白过曝，不要用' : `${s}：和 simple 分不出`, sampler: `euler / ${s}`, file: 'Anima/L2' })));
    rows += 6;
  }
  if (upto >= 116) {
    // 第 117 步：+ 今日基线，从最后一行预填，再改模型 / cfg / steps / 复盘
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(1)';
    for (const [label, v] of [['模型 / LoRA', 'base-v1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', '今天最佳：cfg 4 的 2D 网格第 3 行；明天验证 steps 30 够不够']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  检查结果：${st.text}`);
}

/** 一列节点上下排着的近景（第 6–10、37–41、53–57、72–75、88 步）：step 那一步的工作流里 ids 中有的节点 */
async function columnShot(page, id, step, ids, { mark = null } = {}) {
  const wf = l2Stage(step);
  const present = ids.filter((i) => wf.nodes.some((n) => n.id === i));
  const { r, clip } = await focus(page, wf, 'L2', present, `({ ${present.map((n, i) => `n${i}: ${N(n)}`).join(', ')} })`, { pad: 90 });
  const pins = mark ? mark(r) : [];
  return shot(page, clip, id, pins);
}
/** 创建列表 / 批量图像 的第 slot 个口接上线之后的近景：① 来源的输出圆点（两个节点之间的缝里、上方）、② 那个口（缝里、下方）、
 *  ③ 新多出来的口（那一行框出来，编号贴在节点右侧：两个口只隔 20 像素，编号挤不进缝里） */
const listPins = (r, color) => {
  const gap = r.inn.x - (r.out.x + r.out.w), mid = Math.min(gap / 2, 60);
  return [
    pin(r.out.x + r.out.w + mid, r.out.y - 28, '①', color),
    pin(r.inn.x - mid, r.inn.y + r.inn.h + 28, '②', color),
    ...(r.neu ? [{ kind: 'box', x: r.neu.x - 3, y: r.neu.y + r.neu.h / 2 - 11, w: r.b.x + r.b.w - r.neu.x + 5, h: 22, color }, pin(r.b.x + r.b.w + 26, r.neu.y + r.neu.h / 2, '③', color)] : []),
  ];
};
/** 静态的「来源 → 创建列表 第 slot 个口」，newKey 是这一步新多出来的口（没有就不标 ③） */
async function listLinkShot(page, id, step, outKey, slot, listId, newKey = null, { label = false } = {}) {
  const wf = label ? l2LabelStage(step) : l2Stage(step);
  return linkShotL2(page, id, wf, outKey, `${listId}-in-${slot}`, { extra: newKey ? { neu: S(newKey) } : {}, pins: listPins, name: label ? 'L2_label' : 'L2' });
}
/** 真实拖动：从 outKey 的输出圆点拖到 创建列表 第 slot 个口上松手，核对口数变成 expectSlots，再按 listPins 标 */
async function dragLinkShot(page, id, step, outKey, listId, slot, expectSlots, newKey = null) {
  const wf = l2Stage(step);
  await stage(page, wf, 'L2');
  const [o, t] = [outKey.split('-')[0], String(listId)];
  await centerOn(page, [o, t], { vw: VP });
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(`${listId}-in-${slot}`)} })`);
  const before = await page.evaluate(`app.graph.links.size`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(600);
  const st = JSON.parse(await page.evaluate(`JSON.stringify({ links: app.graph.links.size, slots: app.graph._nodes.find((n) => String(n.id) === '${t}').inputs.length })`));
  if (st.links !== before + 1 || st.slots !== expectSlots) throw new Error(`拖到 ${listId}-in-${slot} 之后连线 ${st.links}（应为 ${before + 1}）、口数 ${st.slots}（应为 ${expectSlots}）`);
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(listId)}, out: ${S(outKey)}, inn: ${S(`${listId}-in-${slot}`)}${newKey ? `, neu: ${S(newKey)}` : ''} }`);
  await page.parkMouse(r.b.x + r.b.w + 200, r.b.y + r.b.h + 160);
  await page.call('nextFrame');
  const color = await page.call('slotColor', outKey) || await page.call('slotColor', `${listId}-out-0`);
  return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP), id, listPins(r, color));
}
/** 第 102 步：点一下第一个节点的标题栏，按住 Ctrl 再点其余的（真实的 Ctrl 点选，空白处左键拖是挪画布、框选不出来）。核对接选中的正是 ids */
async function selectThree(page, ids) {
  const t = await rects(page, `({ ${ids.map((id, i) => `t${i}: P.titleRect(${id})`).join(', ')} })`);
  await page.click(t.t0.x + t.t0.w / 2, t.t0.y + t.t0.h / 2);
  await sleep(300);
  for (let i = 1; i < ids.length; i++) {
    const r = (await rects(page, `P.titleRect(${ids[i]})`)) || t[`t${i}`];
    await page.mouse('mouseMoved', r.x + r.w / 2, r.y + r.h / 2);
    await page.mouse('mousePressed', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 1, clickCount: 1, modifiers: 2 });
    await sleep(40);
    await mouseReleaseCtrl(page, r);
    await sleep(300);
  }
  const sel = JSON.parse(await page.evaluate(`JSON.stringify(Object.keys(app.canvas.selected_nodes || {}).map(String).sort())`));
  if (JSON.stringify(sel) !== JSON.stringify(ids.map(String).sort())) throw new Error(`Ctrl 点完选中的是 ${JSON.stringify(sel)}，不是 ${JSON.stringify(ids)}`);
  return t;
}
async function mouseReleaseCtrl(page, r) {
  await page.mouse('mouseReleased', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 0, clickCount: 1, modifiers: 2 });
}
/** 第 103 / 104 步：鼠标停在 screen 点上按 Ctrl+Shift+V，多出 3 个节点、选区是粘出来的三个。返回新节点的 id */
async function pasteBranch(page, screen) {
  const before = JSON.parse(await page.evaluate(`JSON.stringify(app.graph._nodes.map((n) => String(n.id)))`));
  await page.parkMouse(screen.x, screen.y);
  await page.key('v', { ctrl: true, shift: true });
  await sleep(1200);
  const st = JSON.parse(await page.evaluate(`JSON.stringify({ ids: app.graph._nodes.map((n) => String(n.id)).filter((i) => !${JSON.stringify(before)}.includes(i)), sel: Object.keys(app.canvas.selected_nodes || {}).map(String).sort() })`));
  if (st.ids.length !== 3) throw new Error(`Ctrl+Shift+V 后多出 ${st.ids.length} 个节点，不是 3：${JSON.stringify(st)}`);
  if (JSON.stringify(st.sel) !== JSON.stringify([...st.ids].sort())) throw new Error(`粘完选区不是粘出来的三个：${JSON.stringify(st)}`);
  return st.ids;
}
/** 粘出来的三个节点的位置和连线（核对：K采样器 的 模型 / 正面 / 负面 / Latent / 步数 / cfg 六条从外面接着） */
const branchState = (page, ids) => page.evaluate(`JSON.stringify(app.graph._nodes.filter((n) => ${JSON.stringify(ids)}.includes(String(n.id))).map((n) => ({ id: n.id, type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), ext: n.inputs.filter((i) => i.link != null).map((i) => i.name + '←' + app.graph.links.get(i.link).origin_id) })))`).then(JSON.parse);
/** 两个离得远的节点各一张近景左右拼：第一个框 aWidget（编号 ①），第二个框 bWidget（编号 ②） */
async function pairShot(page, id, wf, [a, b], aWidget, bWidget, { name = 'L2_label', color = C.green } = {}) {
  const left = await focus(page, wf, name, [a], `({ w: ${W(a, aWidget)} })`, { pad: 110 });
  const l = await shot(page, left.clip, id, [...rowPin(left.r.w, '①', color)]);
  const right = await focus(page, wf, name, [b], `({ w: ${W(b, bWidget)} })`, { pad: 110 });
  const r = await shot(page, right.clip, id, [...rowPin(right.r.w, '②', color)]);
  return stitchPair(l, r);
}
/** Ctrl+Shift+V 粘出来的那一支的 K采样器 左上角相对鼠标的偏移（第一次拍时量出来；0 0 = 正好落在鼠标上） */
const PASTE_OFFSET = [0, 0];
/** 第 103 / 104 步：真实的 Ctrl 点选、Ctrl+C、Ctrl+Shift+V（times 次）。第 k 支落在第一支下面 330 × k 处（和 l2LabelStage 摆的一样）。
 *  核对粘出来的 K采样器 的 模型 / 正面条件 / 负面条件 / Latent图像 / 步数 / cfg 六条从外面接着、VAE解码 的 vae 也接着、三个连着。返回裁剪框和标注 */
async function labelPaste(page, times) {
  await stage(page, l2LabelStage(102), 'L2_label');
  await centerOn(page, [31, 32, LABEL_ID.ov1], { scale: 0.9, vw: VP_L2, shift: [0, -330] });
  await selectThree(page, [31, 32, LABEL_ID.ov1]);
  await page.key('c', { ctrl: true });
  await sleep(400);
  const all = [];
  for (let k = 1; k <= times; k++) {
    const target = await page.call('toScreen', 1529.57, 60 + 330 * k);
    all.push(...await pasteBranch(page, { x: target.x + PASTE_OFFSET[0], y: target.y + PASTE_OFFSET[1] }));
  }
  const st = await branchState(page, all);
  console.log(`\n  粘出来的：${JSON.stringify(st)}`);
  for (const k of [LABEL_ID.ks2, LABEL_ID.ks3].slice(0, times)) {
    const ks = st.find((n) => String(n.id) === String(k));
    if (!ks) throw new Error(`第 ${k} 支没粘出来：${JSON.stringify(st)}`);
    const ext = ks.ext.map((e) => e.split('←')[0]).sort();
    if (JSON.stringify(ext) !== JSON.stringify(['cfg', 'latent_image', 'model', 'negative', 'positive', 'steps'].sort())) throw new Error(`第 ${k} 支的 K采样器 外面的线不对：${JSON.stringify(ks.ext)}`);
    if (Math.abs(ks.pos[0] - 1529.57) > 2 || Math.abs(ks.pos[1] - (k === LABEL_ID.ks2 ? 390 : 720)) > 2) console.log(`\n  ⚠ 第 ${k} 支落在 ${JSON.stringify(ks.pos)}，和摆的（1529.57, ${k === LABEL_ID.ks2 ? 390 : 720}）不一样`);
  }
  await page.parkMouse(2600, 1150);
  await page.call('nextFrame');
  const lastKs = times === 1 ? LABEL_ID.ks2 : LABEL_ID.ks3;
  const lastOv = times === 1 ? LABEL_ID.ov2 : LABEL_ID.ov3;
  const r = await rects(page, `({ ks1: ${N(31)}, ov1: ${N(LABEL_ID.ov1)}, ksN: ${N(lastKs)}, ovN: ${N(lastOv)} })`);
  return { clip: cropAround(union(r.ks1, r.ov1, r.ksN, r.ovN), { pad: 100, minW: 1200, minH: 600 }, VP_L2), pins: [pin(r.ksN.x - 16, r.ksN.y - 16, '①', C.green), label(r.ksN.x + 60, r.ksN.y + r.ksN.h + 40, times === 1 ? '第二支：粘出来的三个连着，六条线从外面接着' : '第三支：同样连着外面', C.green)], st };
}

// ---------- 03-01 步骤图的辅助函数（上面的 l3-* 条目引用；各步的工作流状态在 l3-stage.mjs） ----------
/** 整幅画布：2900×1250 的视口，scale 0.68（L3 连拖开的 保存图像 有 4000 宽、1480 高），图坐标 (-400, -70) 落在 (100, 80)；各张之间节点不跳 */
const L3_SCALE = 0.68;
const L3_ANCHOR = [[-400, -70], [100, 80]];
/** 走真实路径的两张（侧栏「工作流」点 L1、标签页右键「另存为」L3）：学习者的 L1.json 放进服务端 workflows/，拍完连 L3.json 一起删 */
const L3_SERVER_FILES = ['L1.json', 'L3.json'];
async function installL1L3() {
  const before = await listWorkflows();
  const clash = [...L3_SERVER_FILES, 'L2.json', 'L2_label.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  writeFileSync(join(USER_DIR, 'workflows', 'L1.json'), JSON.stringify(learnerL1()));
}
async function removeL3() {
  for (const f of L3_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
/** 整幅画布（03-01）：固定锚点。返回 { all: 全部节点在视口里的矩形, ...rectExpr 读到的 } */
async function l3Canvas(page, wf, name, rectExpr) {
  await stage(page, wf, name);
  await page.call('place', L3_SCALE, ...L3_ANCHOR);
  await page.call('nextFrame');
  await blurWidget(page);
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return P.rectOf(b); })()`);
  return { all, ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框（03-01）：同 l2Clip，2900 宽的视口，宽到最右的节点再留 60，高到最下面的节点再留 70（至少 760） */
const l3Clip = (r) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(VP_L2[0], Math.ceil(r.all.x + r.all.w + 60)) - CANVAS_MIN.x, height: Math.min(VP_L2[1], Math.max(760, r.all.y + r.all.h + 70)) - CANVAS_MIN.y });
/** 第 5 / 48 / 63 步：像学习者一样双击空白处、输类名、回车，节点贴着鼠标走，挪到 dropPos（图坐标，节点左上角落在这里）点一下放下。返回新节点的 id（字符串）。
 *  回车后节点落在搜索框打开时的位置、带着它和鼠标的偏移跟着鼠标走，所以先读它的 pos，再把鼠标挪过差值 */
async function addViaSearch(page, at, typeName, dropPos) {
  await hideOverlays(page);
  const before = await page.evaluate(`app.graph._nodes.length`);
  await openSearch(page, at);
  await page.insertText(typeName);
  await sleep(800);
  await page.key('Enter');
  await sleep(900);
  const n = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { id: String(n.id), type: n.type, subgraph: n.subgraph?.name ?? null, pos: [...n.pos], scale: app.canvas.ds.scale }; })())`));
  const count = await page.evaluate(`app.graph._nodes.length`);
  if (count !== before + 1 || (n.type !== typeName && n.subgraph !== typeName)) throw new Error(`回车后没加上 ${typeName}：${JSON.stringify({ count, before, n })}`);
  if ((await page.call('overlays')).length) throw new Error('回车后搜索框没关：' + JSON.stringify(await page.call('overlays')));
  // 鼠标在 at 处时节点左上角在 n.pos：要落到 dropPos，鼠标得挪 (dropPos - n.pos) × scale
  const dx = (dropPos[0] - n.pos[0]) * n.scale, dy = (dropPos[1] - n.pos[1]) * n.scale;
  const target = { x: at.x + dx, y: at.y + dy };
  if (target.x < 60 || target.y < 50 || target.x > 1590 || target.y > 990) throw new Error(`放节点的鼠标位置出视口了：${JSON.stringify({ at, n, dropPos, target })}`);
  await page.mouse('mouseMoved', at.x + dx / 2, at.y + dy / 2);
  await sleep(200);
  await page.mouse('mouseMoved', target.x, target.y);
  await sleep(300);
  await page.mouse('mouseMoved', target.x + 1, target.y + 1);
  await sleep(300);
  await page.click(target.x, target.y);
  await sleep(500);
  const fin = await page.evaluate(`JSON.stringify(app.graph._nodes.find((x) => String(x.id) === '${n.id}').pos.map((v) => +v.toFixed(1)))`);
  console.log(`\n  ${typeName} 放在 ${fin}（要放 ${JSON.stringify(dropPos)}）`);
  return n.id;
}
/** 加载图像 的「图像」下拉（Nodes 2.0 里是一个没有 role 的 button，文字是文件名；右边是上传的文件夹图标） */
const loadCombo = (id) => `[data-node-id="${id}"] [data-widget-name="image"] button`;
/** 第 6 步：点 加载图像 的「图像」下拉框，等选图面板出来（[data-testid=form-dropdown-menu]，412 宽、约 640 高，默认开在下拉框下面）。返回面板、三个页签、搜索框、缩略图的矩形 */
async function openImagePicker(page, loadId) {
  const b = await rects(page, `({ btn: P.center(${JSON.stringify(loadCombo(loadId))}), node: ${N(loadId)} })`);
  if (!b.btn) throw new Error(`加载图像（${loadId}）上没有「图像」下拉框`);
  await page.click(b.btn.x, b.btn.y);
  const hit = await page.call('waitOverlay', '已导入.*已生成|已生成.*已导入', 6000);
  if (!hit) throw new Error('点「图像」下拉框后没有选图面板：' + JSON.stringify(await page.call('overlays')));
  await sleep(700);
  const r = await page.evaluate(`(() => { const P = window.__shot; const m = document.querySelector('[data-testid=form-dropdown-menu]'); if (!m) return null; const tab = (t) => P.center([...m.querySelectorAll('button')].find((x) => x.innerText.trim() === t)); const input = m.querySelector('input'); return { menu: P.rect(m), dlg: P.rect(m.closest('[role=dialog]')), tabs: { all: tab('全部'), imported: tab('已导入'), generated: tab('已生成') }, upload: tab('上传'), search: P.rect(input), searchPlaceholder: input?.placeholder, imgs: [...m.querySelectorAll('img')].map((i) => ({ alt: i.alt, rect: P.rect(i) })), text: m.innerText.replace(/\\s+/g, ' ').slice(0, 300) }; })()`);
  if (!r || !r.tabs.imported || !r.search.w) throw new Error('选图面板里没找到页签 / 搜索框：' + JSON.stringify(r));
  await page.parkMouse(b.node.x + 30, b.node.y - 24);
  await page.call('nextFrame');
  return { ...r, node: b.node, btn: b.btn };
}
/** 第 7 步：点「已导入」，在搜索框里输 text，点第一张缩略图。面板关掉，控件的值变成那张图。返回选中的文件名 */
async function pickImage(page, text, file) {
  const tabs = await page.evaluate(`(() => { const P = window.__shot; const m = document.querySelector('[data-testid=form-dropdown-menu]'); const tab = (t) => P.center([...m.querySelectorAll('button')].find((x) => x.innerText.trim() === t)); return { imported: tab('已导入'), search: P.center(m.querySelector('input')) }; })()`);
  await page.click(tabs.imported.x, tabs.imported.y);
  await sleep(600);
  await page.click(tabs.search.x, tabs.search.y);
  await page.insertText(text);
  await sleep(700);
  const imgs = await page.evaluate(`(() => { const P = window.__shot; const m = document.querySelector('[data-testid=form-dropdown-menu]'); return [...m.querySelectorAll('img')].map((i) => ({ alt: i.alt, rect: P.rect(i) })); })()`);
  const hit = imgs.find((i) => i.alt === file);
  if (!hit) throw new Error(`「已导入」里搜 ${text} 没有那张 ${file}：${JSON.stringify(imgs)}`);
  await page.click(hit.rect.x + hit.rect.w / 2, hit.rect.y + hit.rect.h / 2);
  await sleep(900);
  const left = await page.call('overlays');
  if (left.length) throw new Error('点缩略图之后面板没关：' + JSON.stringify(left));
  return hit.alt;
}
/** 点节点的「显示高级输入」，确认多出 widgetName 那一栏、按钮变成「隐藏高级输入」 */
async function clickAdvanced(page, nodeId, widgetName) {
  const b = await rects(page, `({ btn: P.center('[data-node-id="${nodeId}"] [data-testid=advanced-inputs-button]'), before: [...document.querySelectorAll('[data-node-id="${nodeId}"] [data-widget-name]')].map((e) => e.getAttribute('data-widget-name')) })`);
  if (!b.btn) throw new Error(`节点 ${nodeId} 上没有「显示高级输入」按钮`);
  await page.click(b.btn.x, b.btn.y);
  await sleep(800);
  const after = JSON.parse(await page.evaluate(`JSON.stringify({ names: [...document.querySelectorAll('[data-node-id="${nodeId}"] [data-widget-name]')].map((e) => e.getAttribute('data-widget-name')), btn: document.querySelector('[data-node-id="${nodeId}"] [data-testid=advanced-inputs-button]')?.innerText.trim() })`));
  if (!after.names.includes(widgetName) || after.btn !== '隐藏高级输入') throw new Error(`点「显示高级输入」之后 ${nodeId} 上没有多出「${widgetName}」：${JSON.stringify(after)}`);
  return { before: b.before, after };
}
/** 打开一个下拉（button[role=combobox]），点文字等于 text 的那一项（真实的点选）。返回选中后的值 */
async function selectCombo(page, nodeId, widgetName, text) {
  const sel = `[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] button[role=combobox]`;
  const b = await rects(page, `({ btn: P.center(${JSON.stringify(sel)}), value: P.widget(${nodeId}, ${JSON.stringify(widgetName)}) })`);
  if (!b.btn) throw new Error(`节点 ${nodeId} 上没有「${widgetName}」下拉框`);
  await page.click(b.btn.x, b.btn.y);
  const pop = await page.call('waitOverlay', 'anima-', 5000);
  if (!pop) throw new Error(`点「${widgetName}」下拉框后没有列表：` + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(b.btn.x - 200, b.btn.y + 220);
  const opt = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const el = w ? [...w.querySelectorAll('[role=option]')].find((e) => e.innerText.trim() === ${JSON.stringify(text)}) : null; return el ? P.center(el) : null; })()`);
  if (!opt) throw new Error(`下拉里没有「${text}」`);
  await page.click(opt.x, opt.y);
  await sleep(600);
  const value = await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`);
  if (value !== text) throw new Error(`选完之后「${widgetName}」是「${value}」，不是「${text}」`);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('选完之后下拉没关：' + JSON.stringify(left));
  await blurWidget(page);
  return value;
}
/** 数字框：点一下、Ctrl+A、输入、回车（学习者改一个值的动作），读回控件的值核对 */
async function typeWidget(page, nodeId, widgetName, text, { expect = null } = {}) {
  const r = await rects(page, `P.center('[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] input')`);
  if (!r) throw new Error(`节点 ${nodeId} 上没有「${widgetName}」数字框`);
  await page.click(r.x, r.y);
  await sleep(150);
  await page.key('a', { ctrl: true });
  await sleep(100);
  await page.insertText(String(text));
  await sleep(150);
  await page.key('Enter');
  await sleep(500);
  const value = await page.evaluate(`String(window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)}))`);
  const want = expect == null ? String(text) : String(expect);
  if (value !== want) throw new Error(`「${widgetName}」填完是「${value}」，不是「${want}」`);
  await blurWidget(page);
  return value;
}
/** 多行文本框（CLIP文本编码 的「文本」）：点进去、Ctrl+A、粘贴全文，读回核对 */
async function pasteText(page, nodeId, text, { selectAll = true } = {}) {
  const r = await rects(page, `P.center('[data-node-id="${nodeId}"] [data-widget-name="text"] textarea, [data-node-id="${nodeId}"] [data-widget-name="text"] input')`);
  if (!r) throw new Error(`节点 ${nodeId} 上没有「文本」框`);
  await page.click(r.x, r.y);
  await sleep(150);
  if (selectAll) { await page.key('a', { ctrl: true }); await sleep(100); }
  await page.insertText(text);
  await sleep(400);
  const value = await page.evaluate(`String(window.__shot.widget(${nodeId}, 'text'))`);
  if (value !== text) throw new Error(`节点 ${nodeId} 的「文本」粘完不一样：${JSON.stringify(value.slice(0, 60))}`);
  await blurWidget(page);
  return value;
}
/** 点一下 布尔值 的开关（真实点击），from 是点之前的状态；step 是摆画面用的工作流（点之前那一步） */
async function toggleBoolL3(page, id, step, from, { pinText = '①', color = C.green, pad = 120 } = {}) {
  const { r } = await focus(page, typeof step === 'number' ? l3Stage(step) : step, 'L3', [43], `({ node: ${N(43)}, sw: P.domRect('[data-node-id="43"] button[role=switch]') })`, { pad });
  if (!r.sw) throw new Error('布尔值 节点上没有开关');
  const pre = await page.evaluate(`window.__shot.widget(43, 'value')`);
  if (pre !== from) throw new Error(`点之前 布尔值 是 ${pre}，不是 ${from}`);
  await page.click(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h / 2);
  await sleep(600);
  const after = await rects(page, `({ value: P.widget(43, 'value'), state: document.querySelector('[data-node-id="43"] button[role=switch]')?.getAttribute('data-state'), sw: P.domRect('[data-node-id="43"] button[role=switch]'), node: ${N(43)} })`);
  if (after.value !== !from || after.state !== (from ? 'unchecked' : 'checked')) throw new Error('点开关后状态不对：' + JSON.stringify(after));
  const left = await settle(page, r.node.x - 200, r.node.y + 260);
  if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
  const clip = cropAround(after.node, { pad, minW: 900, minH: 600 }, VP);
  return shot(page, clip, id, [{ kind: 'box', x: after.sw.x - 3, y: after.sw.y - 3, w: after.sw.w + 6, h: after.sw.h + 6, color }, pinBeside(after.sw, pinText, color, 'right')]);
}
/** 顶掉（真实拖动）：从 outKey 的输出圆点拖到已经接着线的 inKey 输入圆点上松手。核对连线数不变、这条输入的线换成从 outKey 的节点来。
 *  返回 { r: 两个节点的矩形和两个圆点, replaced: 被顶掉那条线的来源节点类型 }，裁剪按 linkShotL2 的办法 */
async function replaceLinkShot(page, id, wf, outKey, inKey, { vw = VP, pad = 90, extraIds = [], extra = {}, name = 'L3', pins = null } = {}) {
  await stage(page, wf, name);
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const span = await page.evaluate(`(() => { const g = app.graph; const ns = [${[o, t, ...extraIds].map((i) => `g._nodes.find((n) => String(n.id) === '${i}')`).join(', ')}]; const x0 = Math.min(...ns.map((n) => n.pos[0])), x1 = Math.max(...ns.map((n) => n.pos[0] + Math.max(n.size[0], 225))), y0 = Math.min(...ns.map((n) => n.pos[1] - 30)), y1 = Math.max(...ns.map((n) => n.pos[1] + n.size[1] + 10)); return [x1 - x0, y1 - y0]; })()`);
  const scale = Math.min(1, (vw[0] - 320) / Math.max(700, span[0]), (vw[1] - 160) / Math.max(400, span[1]));
  await centerOn(page, [o, t, ...extraIds], { scale, vw, shift: [0, 40] });
  await blurWidget(page);
  const pre = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = app.graph; const t = g._nodes.find((n) => String(n.id) === '${t}'); const slot = ${inKey.split('-')[2]}; const l = t.inputs[slot].link; return { links: g.links.size, old: l == null ? null : g._nodes.find((n) => n.id === g.links.get(l).origin_id)?.type, oldId: l }; })())`));
  if (pre.oldId == null) throw new Error(`${inKey} 上原来没有线，谈不上顶掉`);
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(inKey)} })`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(800);
  const post = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = app.graph; const t = g._nodes.find((n) => String(n.id) === '${t}'); const slot = ${inKey.split('-')[2]}; const l = t.inputs[slot].link; const lk = l == null ? null : g.links.get(l); return { links: g.links.size, origin: lk ? String(lk.origin_id) : null, stillOld: l === ${pre.oldId} , popups: window.__shot.overlays().length }; })())`));
  if (post.links !== pre.links || post.origin !== o || post.stillOld || post.popups) throw new Error(`顶掉之后不对（连线数 ${pre.links}→${post.links}，${inKey} 的来源 ${post.origin}，旧线还在 ${post.stillOld}，弹层 ${post.popups}）`);
  console.log(`\n  顶掉：${inKey} 原来从 ${pre.old} 来，现在从 ${o} 来；连线数不变（${post.links}）`);
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}, ${Object.entries(extra).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
  const color = await page.call('slotColor', outKey) || await page.call('typeColor', '*');
  const ps = pins ? pins(r, color) : (r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')]);
  const all = await page.evaluate(`(() => { const P = window.__shot; const ids = ${JSON.stringify([o, t, ...extraIds])}; const rs = ids.map((i) => P.nodeRect(i)).filter(Boolean); return rs.length ? { x: Math.min(...rs.map((q) => q.x)), y: Math.min(...rs.map((q) => q.y)), w: Math.max(...rs.map((q) => q.x + q.w)) - Math.min(...rs.map((q) => q.x)), h: Math.max(...rs.map((q) => q.y + q.h)) - Math.min(...rs.map((q) => q.y)) } : null; })()`);
  return { png: await shot(page, cropAround(all, { pad, minW: 900, minH: 600 }, vw), id, ps), r, replaced: pre.old };
}
/** 两张以上的近景拼成网格（l3-settings-check：四个节点两行两列），中间留 gap 像素，底色和画布一样 */
async function stitchGrid(bufs, cols, gap = 24) {
  const { default: sharp } = await import('sharp');
  const metas = await Promise.all(bufs.map((b) => sharp(b).metadata()));
  const rows = Math.ceil(bufs.length / cols);
  const cw = Math.max(...metas.map((m) => m.width)), ch = Math.max(...metas.map((m) => m.height));
  const composite = bufs.map((b, i) => ({ input: b, left: (i % cols) * (cw + gap), top: Math.floor(i / cols) * (ch + gap) }));
  return sharp({ create: { width: cols * cw + (cols - 1) * gap, height: rows * ch + (rows - 1) * gap, channels: 3, background: '#141414' } }).composite(composite).png().toBuffer();
}
/** 输入目录的文件列表（照 setup-output-folder 的办法生成，不是文件管理器截图）：ComfyUI-Shared 下并排的 input / output / models 三个文件夹，input 里只有一张 L0_00001_.png */
function inputFolderHtml({ size, mtimeMs, folders }) {
  const fmt = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`);
  const p = (n) => String(n).padStart(2, '0');
  const stampOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const stamp = stampOf(mtimeMs);
  const code = 'font-family:Consolas,monospace;color:#ffd479;';
  const td = 'padding:12px 18px;border-bottom:1px solid #2a2a2e;';
  const th = 'padding:10px 18px;border-bottom:1px solid #2a2a2e;text-align:left;font-weight:400;color:#8f8f99;font-size:18px;';
  const folder = (name, note, tag) => `<tr>
    <td style="${td}"><svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span style="font-size:23px;${name === 'input' ? 'color:#fff;font-weight:700;' : ''}">${name}</span><span style="margin-left:22px;font-size:20px;color:#d6d6dd;">${note}</span>${tag ? `<span style="margin-left:14px;font-size:17px;font-weight:700;color:#141414;background:${tag};border-radius:8px;padding:2px 10px;vertical-align:3px;">复制到这里</span>` : ''}</td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${stampOf(folders[name])}</td><td style="${td}color:#a9a9b4;font-size:19px;">文件夹</td><td style="${td}color:#a9a9b4;font-size:19px;text-align:right;"></td></tr>`;
  const file = `<tr>
    <td style="${td}"><svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><rect x="3" y="4" width="18" height="16" rx="2" fill="#6ea8fe"/><path fill="#fff" opacity=".9" d="M8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5 18l4.5-5 3 3 2.5-2.5L19 18z"/></svg><span style="font-size:23px;">L0_00001_.png</span></td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${stamp}</td><td style="${td}color:#a9a9b4;font-size:19px;">PNG 图像</td><td style="${td}color:#a9a9b4;font-size:19px;text-align:right;">${fmt(size)}</td></tr>`;
  const crumb = (names, last) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-bottom:none;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">
      <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>${names[0]}</span>${names.slice(1).map((n, i) => `<span style="color:#666;">›</span><span style="${i === names.length - 2 ? 'color:#fff;font-weight:700;' : ''}">${n}</span>`).join('')}</div>`;
  const table = (rows) => `<table style="width:100%;border-collapse:collapse;border:1px solid #333;border-radius:0 0 12px 12px;background:#1b1b1f;"><tr><th style="${th}">名称</th><th style="${th}">修改日期</th><th style="${th}">类型</th><th style="${th}text-align:right;">大小</th></tr>${rows}</table>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1560px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">输入目录：把出好的图复制进 ComfyUI-Shared\\input</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 24px;line-height:1.6;">输入目录和输出目录并排，都在 <code style="${code}">ComfyUI-Shared</code> 下：输出目录存出来的图，输入目录放要喂给工作流的图，模型目录 <code style="${code}">models</code> 也在旁边。在文件管理器里打开输出目录里的 <code style="${code}">Anima</code> 文件夹，把 L0 那一课出的第一张 <code style="${code}">L0_00001_.png</code> 复制一份，粘贴到旁边的 <code style="${code}">input</code> 文件夹里。这是按实际放的文件生成的列表，不是文件管理器的截图。</div>
    ${crumb(['ComfyUI-Shared'])}${table([folder('input', '放要喂给工作流的图，加载图像 只认它第一层', C.blue), folder('output', '存出来的图，按保存图像 的前缀分子文件夹'), folder('models', '模型文件')].join(''))}
    <div style="height:28px;"></div>
    ${crumb(['ComfyUI-Shared', 'input'])}${table(file)}</div></body></html>`;
}
// ---- 真出图（03-01）：产物 output/Anima/L3_0000N_.png，每张拍完就删 ----
const l3Products = [];
/** 摆好某一步的 L3，点 Run 栏「运行」，进度条出来时截一张（progressNode：等到这个节点在跑才截，两个 K采样器 依次跑时用）；跑完把产物读进来当 resultId，
 *  在 figures-out/<resultId>/ 留 PNG 加 .api.json / .workflow.json；ref 给了就逐字节比。产物拍完删 */
async function l3RunShot(page, id, step, { resultId = id, progressId = id, minProgress = 0.4, progressNode = null, ref = null, extraNodes = [] } = {}) {
  await assertQueueEmpty();
  await stage(page, l3Stage(step), 'L3');
  await page.call('place', L3_SCALE, ...L3_ANCHOR);
  await page.call('nextFrame');
  await settle(page, 1400, 1100);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  let png = null;
  if (progressId) {
    const t0 = Date.now();
    const want = progressNode == null ? null : String(progressNode);
    // 等到 minProgress；指定了节点就等那个节点的进度（两个 K采样器 依次跑，每次的进度都从 0 起，只看比例分不出是谁）
    while (Date.now() - t0 < 240000) {
      const st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`));
      if (st.p >= minProgress && (want == null || st.n === want)) break;
      await sleep(120);
    }
    if (want != null && (await page.evaluate(`window.__shotProgressNode`)) !== want) throw new Error(`没等到节点 ${want} 的进度条`);
    await assertOneActiveTask(page);
    await hideOverlays(page, 1500);
    await page.call('nextFrame');
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: ${N(31)}, more: [${extraNodes.map((n) => N(n)).join(', ')}] }`);
    png = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks, ...st.more.filter(Boolean)), { pad: 90, minW: 900, minH: 600 }, VP_L2), progressId);
  }
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  if (!/^L3_\d+_\.png$/.test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/L3_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  }
  const out = readFileSync(local);
  if (resultId) {
    const texts = pngTexts(out);
    mkdirSync(join(ROOT, 'figures-out', resultId), { recursive: true });
    writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}_00001_.png`), out);
    if (texts.prompt) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.api.json`), texts.prompt);
    if (texts.workflow) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.workflow.json`), texts.workflow);
    console.log(`\n  产物已存 figures-out/${resultId}/（PNG ${pngSize(out).width}×${pngSize(out).height}，嵌 ${Object.keys(texts).join(' / ')}）`);
  }
  await removeProduct(local);
  l3Products.push(`${file.subfolder}/${file.filename}`);
  return { png, extra: resultId && resultId !== progressId ? { [resultId]: out } : {}, compare, file: `${file.subfolder}/${file.filename}` };
}
// ---- 实验记录本（03-01 的六张是逐张累积的） ----
const LAB_ROWS_L3_SWEEP = [
  { purpose: 'denoise 五档', result: '0.2：几乎没动' }, { purpose: 'denoise 五档', result: '0.3：只补细节' }, { purpose: 'denoise 五档', result: '0.5：细节重画' },
  { purpose: 'denoise 五档', result: '0.7：细节变得最多' }, { purpose: 'denoise 五档', result: '1.0：就是原图' },
].map((r) => ({ ...r, denoise: r.result.split('：')[0], file: 'Anima/L3' }));
const LAB_ROWS_L3_FINE = [
  { purpose: 'denoise 细扫（种子 11）', result: '0.3：原来的脸' }, { purpose: 'denoise 细扫（种子 11）', result: '0.4：嘴没变，五官没变，选它' }, { purpose: 'denoise 细扫（种子 11）', result: '0.5：嘴闭上了，眼睛窄了' },
  { purpose: 'denoise 细扫（种子 11）', result: '0.6：脸转了一点' }, { purpose: 'denoise 细扫（种子 11）', result: '0.7：五官变了' },
].map((r) => ({ ...r, denoise: r.result.split('：')[0], file: 'Anima/L3' }));
const LAB_ROWS_L3_RUNS = [
  { purpose: 'Turbo 试稿找构图', result: '8 步出构图，带 Turbo 味', model: 'base-v1.0 + turbo-lora 1.0', prompt: '模板 A', steps: '8', cfg: '1', denoise: '1', file: 'Anima/L3' },
  { purpose: '同种子换 Aesthetic 出成品', result: '背景有了，AI 味淡了，五官换了', model: 'aesthetic-v1.1', prompt: '模板 E', steps: '30', cfg: '4', denoise: '1', file: 'Anima/L3' },
  { purpose: 'Turbo 潜空间交给 Aesthetic 精修', result: '构图和试稿一致，五官没变', model: 'aesthetic-v1.1（从 Turbo 潜空间起）', prompt: '模板 E', steps: '30', cfg: '4', denoise: '0.4', file: 'Anima/L3' },
];
/** 课文第 35 → 43 → 53 → 59 → 78 → 79 步的实验记录本：五档五行（生成扫描）、细扫五行（最后一行点「由此扫描」）、试稿 / 成品 / 精修三行（+ 新实验）、今日基线 */
async function labL3(page, upto) {
  await openSite(page);
  const rowCount = () => page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  const fill = async (from, rows) => {
    for (const [i, row] of rows.entries()) {
      const tr = `.lab-table tbody tr:nth-child(${from + i + 1})`;
      await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
      await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
      await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
      for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
    }
  };
  const clickToolbar = async (re) => {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(${re}, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error(`工具条上没找到 ${re}`);
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
  };
  // 第 35 步：五档五行
  await labScan(page, 'denoise', '0.2, 0.3, 0.5, 0.7, 1.0');
  await fill(0, LAB_ROWS_L3_SWEEP);
  let rows = 5;
  if (upto >= 43) {
    // 第 43 步：五档最后一行点「由此扫描」，再生成细扫五行（ID 取下一个，只改 denoise）
    const b = await page.evaluate(`(() => { const P = window.__shot; const tr = document.querySelector('.lab-table tbody tr:nth-child(5)'); const btn = [...tr.querySelectorAll('button')].find((x) => x.innerText.trim() === '由此扫描'); return btn ? P.center(btn) : null; })()`);
    if (!b) throw new Error('第五行上没有「由此扫描」按钮');
    await page.click(b.x, b.y);
    await sleep(500);
    const pressed = await page.evaluate(`document.querySelector('.lab-table tbody tr:nth-child(5) button[aria-pressed]')?.getAttribute('aria-pressed')`);
    if (pressed !== 'true') throw new Error(`点「由此扫描」之后按钮没按下（aria-pressed=${pressed}）`);
    const tpl = await page.evaluate(`document.querySelector('.lab-scan .muted')?.innerText.replace(/\\s+/g, ' ')`);
    console.log(`\n  点「由此扫描」之后：${tpl}`);
    await labScan(page, 'denoise', '0.3, 0.4, 0.5, 0.6, 0.7');
    await fill(rows, LAB_ROWS_L3_FINE);
    rows += 5;
  }
  if (upto >= 53) { await clickToolbar('/^\\+ 新实验$/'); if (await rowCount() !== rows + 1) throw new Error('点「+ 新实验」后没多一行'); await fill(rows, [LAB_ROWS_L3_RUNS[0]]); rows += 1; }
  if (upto >= 59) { await clickToolbar('/^\\+ 新实验$/'); await fill(rows, [LAB_ROWS_L3_RUNS[1]]); rows += 1; }
  if (upto >= 78) { await clickToolbar('/^\\+ 新实验$/'); await fill(rows, [LAB_ROWS_L3_RUNS[2]]); rows += 1; }
  if (upto >= 79) {
    await clickToolbar('/^\\+ 今日基线$/');
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(1)';
    for (const [label, v] of [['模型 / LoRA', 'aesthetic-v1.1'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', '今天最佳：种子迁移的 Aesthetic 成品，背景干净；试稿 8 / 1、成品 30 / 4']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}`);
  return st;
}
/** 一列节点上下排着的近景（第 18–21 步的 浮点数、第 37–40 步）：step 那一步的工作流里 ids 中有的节点；mark 拿到 { n0, n1, … } 的矩形 */
async function columnShotL3(page, id, step, ids = FLOATS_L3, { mark = null } = {}) {
  const wf = l3Stage(step);
  const present = ids.filter((i) => wf.nodes.some((n) => n.id === i));
  const { r, clip } = await focus(page, wf, 'L3', present, `({ ${present.map((n, i) => `n${i}: ${N(n)}, v${i}: ${W(n, 'value')}`).join(', ')} })`, { pad: 90 });
  return shot(page, clip, id, mark ? mark(r) : []);
}
/** 一列里第 k 个节点的「值」行框出来、编号贴左（这一步改的那个） */
const columnRowPin = (r, k, text) => [...rowPin(r[`v${k}`], text, C.green)];
/** 静态的「浮点数 → 创建列表 第 slot 个口」，newKey 是这一步新多出来的口（没有就不标 ③） */
async function listLinkShotL3(page, id, step, outKey, slot, newKey = null) {
  return linkShotL2(page, id, l3Stage(step), outKey, `52-in-${slot}`, { extra: newKey ? { neu: S(newKey) } : {}, pins: listPins, name: 'L3' });
}
/** 第 36 / 46 步：点 K采样器 的种子框、Ctrl+A、输入 seed、回车（真实的输入），种子框右边还是铅笔图标 */
async function seedShot(page, id, step, seed) {
  await stage(page, l3Stage(step), 'L3');
  await centerOn(page, [31], { shift: [0, -40] });
  await page.call('nextFrame');
  const before = await page.evaluate(`window.__shot.widget(31, 'seed')`);
  await typeWidget(page, 31, 'seed', seed);
  const left = await settle(page, 1400, 900);
  if (left.length) throw new Error('改完种子后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ ks: ${N(31)}, ctrl: ${valCtrl(31)}, seed: ${W(31, 'seed')}, mode: P.widget(31, 'control_after_generate'), value: P.widget(31, 'seed'), aria: document.querySelector('[data-node-id="31"] [data-widget-name="seed"] button[data-testid=value-control]')?.getAttribute('aria-label') })`);
  console.log(`\n  种子 ${before} → ${r.value}，模式 ${r.mode}，按钮 ${r.aria}`);
  if (r.value !== seed || r.mode !== 'fixed') throw new Error('种子没改对：' + JSON.stringify(r));
  return shot(page, cropAround(r.ks, { pad: 100, minW: 900, minH: 600 }, VP), id, [...rowPin(r.seed, '①'), pinBeside(r.ctrl, '②', C.blue, 'right')]);
}
/** 第 55 / 56 / 61 / 62 / 68 / 70 步：点「文本」框、Ctrl+A、粘全文（真实的输入；selectAll 为假时框本来就是空的） */
async function pasteShot(page, id, step, nodeId, text, { selectAll = true } = {}) {
  await stage(page, typeof step === 'number' ? l3Stage(step) : step, 'L3');
  await centerOn(page, [nodeId]);
  await page.call('nextFrame');
  await pasteText(page, nodeId, text, { selectAll });
  const left = await settle(page, 1400, 900);
  if (left.length) throw new Error('粘完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ node: ${N(nodeId)}, text: ${W(nodeId, 'text')}, value: String(P.widget(${nodeId}, 'text')).slice(0, 40) })`);
  console.log(`\n  节点 ${nodeId} 的文本框：${r.value}…`);
  return shot(page, cropAround(r.node, { pad: 90, minW: 900, minH: 600 }, VP), id, [{ kind: 'box', x: r.text.ctrl.x - 3, y: r.text.ctrl.y - 3, w: r.text.ctrl.w + 6, h: r.text.ctrl.h + 6, color: C.green }]);
}
/** figures-out/<dir>/ 里文件名匹配 pattern 的第一张 PNG（页尾三张单图的参照） */
function refPng(dir, pattern) {
  const d = join(ROOT, 'figures-out', dir);
  const f = existsSync(d) ? readdirSync(d).filter((n) => pattern.test(n)).sort()[0] : null;
  if (!f) throw new Error(`figures-out/${dir}/ 里没有 ${pattern} 的 PNG`);
  return join(d, f);
}
const INPUT_DIR = process.env.COMFYUI_INPUT_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Shared/input';
const sha256Sync = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');


// ---------- 03-02 步骤图的辅助函数（上面的 l3l-* 条目引用；各步的工作流状态在 l3l-stage.mjs） ----------
const LORA_DIR = process.env.COMFYUI_LORA_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Shared/models/loras';
/** API 直出的参照（figures-out/coldrun/l3lxx/scripts/refs19.py 出的，不入库）：四张 Ctrl+B 单图 + 三张强度单图 */
const L3L_REFS = join(ROOT, 'figures-out', 'coldrun', 'l3lxx', 'refs');
const l3lRef = (name) => { const p = join(L3L_REFS, `${name}.png`); if (!existsSync(p)) throw new Error(`参照 ${p} 不在：先跑 figures-out/coldrun/l3lxx/scripts/refs19.py`); return p; };
/** 学习者照 03-01 存的 L3（票 17 存下的 L3-built-r2.json），视图是存下去时的样子 */
const learnerL3 = () => ({ ...structuredClone(L3_LEARNER), extra: { ds: { scale: 0.4618423064076361, offset: [503.88568493333366, 339.3159705555555] } } });
/** 走真实路径的两张（侧栏「工作流」点 L3、标签页右键「另存为」L3_lora）：学习者的 L3.json 放进服务端 workflows/，拍完连 L3_lora.json 一起删 */
const L3L_SERVER_FILES = ['L3.json', 'L3_lora.json'];
async function installL3Lora() {
  const before = await listWorkflows();
  const clash = [...L3L_SERVER_FILES, 'L1.json', 'L2.json', 'L2_label.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  writeFileSync(join(USER_DIR, 'workflows', 'L3.json'), JSON.stringify(learnerL3()));
}
async function removeL3Lora() {
  for (const f of L3L_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
/** 整幅画布（03-02）：固定锚点。返回 { all: 全部节点在视口里的矩形, ...rectExpr 读到的 } */
async function l3lCanvas(page, wf, name, rectExpr) {
  await stage(page, wf, name);
  await page.call('place', L3L_SCALE, ...L3L_ANCHOR);
  await page.call('nextFrame');
  await blurWidget(page);
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return P.rectOf(b); })()`);
  return { all, ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框（03-02）：同 l3Clip，3100 宽的视口 */
const l3lClip = (r) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(VP_L3L[0], Math.ceil(r.all.x + r.all.w + 60)) - CANVAS_MIN.x, height: Math.min(VP_L3L[1], Math.max(760, r.all.y + r.all.h + 70)) - CANVAS_MIN.y });
/** 把图坐标 g 摆到视口点 s（scale 1） */
const placeGraphAt = (page, g, s) => page.call('place', 1, g, s).then(() => page.call('nextFrame'));
/** 几个节点（含标题栏）的图坐标跨度 → 放进 vw 视口的缩放（同 linkShotL2 的算法） */
async function spanScale(page, ids, vw) {
  const span = await page.evaluate(`(() => { const g = app.graph; const ns = ${JSON.stringify(ids)}.map((i) => g._nodes.find((n) => String(n.id) === String(i))); const x0 = Math.min(...ns.map((n) => n.pos[0])), x1 = Math.max(...ns.map((n) => n.pos[0] + Math.max(n.size[0], 225))), y0 = Math.min(...ns.map((n) => n.pos[1] - 30)), y1 = Math.max(...ns.map((n) => n.pos[1] + n.size[1] + 10)); return [x1 - x0, y1 - y0]; })()`);
  return Math.min(1, (vw[0] - 320) / Math.max(700, span[0]), (vw[1] - 160) / Math.max(400, span[1]));
}
/** 点一下节点的标题栏（只选中它；按 Ctrl+B 之前要这样做，光标落在画布上而不是哪个文本框里） */
async function clickTitle(page, id) {
  const t = await rects(page, `P.titleRect(${id})`);
  if (!t) throw new Error(`画布上没有节点 ${id}`);
  await page.click(t.x + t.w / 2, t.y + t.h / 2);
  await sleep(400);
}
/** 按 Ctrl+B（CDP 真按键），核对 ids 的 mode 变成 expect（{ id: 4 | 0 }） */
async function pressCtrlB(page, expect) {
  await page.key('b', { ctrl: true });
  await sleep(700);
  const modes = JSON.parse(await page.evaluate(`JSON.stringify(Object.fromEntries(${JSON.stringify(Object.keys(expect))}.map((i) => [i, app.graph._nodes.find((n) => String(n.id) === i).mode])))`));
  if (JSON.stringify(modes) !== JSON.stringify(expect)) throw new Error(`Ctrl+B 之后 mode 是 ${JSON.stringify(modes)}，不是 ${JSON.stringify(expect)}`);
  return modes;
}
/** 第 15–16 / 19 / 22 / 23 / 26 / 39 / 51 步：摆好上一步，select（点标题栏，或按住 Ctrl 点两个）+ Ctrl+B（真按键），核对 mode 和 Bypassed 角标，点空白处取消选中，
 *  截两个 LoRA加载器 的近景。badges：按完还该带 Bypassed 角标的节点；extra：rectExpr 里多读的矩形；pins(r, color) 拿到 { a, b, ...extra } */
async function loraBypassShot(page, id, step, { select, expect, badges }, pins, { extra = '', pad = 110 } = {}) {
  await stage(page, l3lStage(step), 'L3_lora');
  await centerOn(page, [58, 59]);
  await blurWidget(page);
  await page.call('nextFrame');
  const pre = JSON.parse(await page.evaluate(`JSON.stringify([58, 59].map((i) => app.graph._nodes.find((n) => String(n.id) === String(i)).mode))`));
  if (select.length > 1) await selectThree(page, select); else await clickTitle(page, select[0]);
  await pressCtrlB(page, expect);
  const left = await settle(page, 300, 860);
  if (left.length) throw new Error('按完 Ctrl+B 鼠标挪开后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ a: ${N(58)}, b: ${N(59)}, ${extra ? extra + ',' : ''} modes: [58, 59].map((i) => app.graph._nodes.find((n) => String(n.id) === String(i)).mode), badges: [58, 59].map((i) => /Bypassed/.test(document.querySelector('[data-node-id="' + i + '"]')?.innerText || '')), opacity: [58, 59].map((i) => getComputedStyle(document.querySelector('[data-node-id="' + i + '"]')).opacity), sel: Object.keys(app.canvas.selected_nodes || {}).length })`);
  const wantBadges = [58, 59].map((i) => badges.includes(i));
  if (JSON.stringify(r.badges) !== JSON.stringify(wantBadges)) throw new Error(`角标不对：${JSON.stringify(r.badges)}，应为 ${JSON.stringify(wantBadges)}`);
  console.log(`\n  Ctrl+B：mode ${JSON.stringify(pre)} → ${JSON.stringify(r.modes)}；Bypassed 角标 ${JSON.stringify(r.badges)}；opacity ${JSON.stringify(r.opacity)}；选中 ${r.sel}`);
  const color = await page.call('slotColor', '58-in-2') || C.blue;
  return shot(page, cropAround(union(r.a, r.b), { pad, minW: 900, minH: 600 }, VP), id, pins(r, color));
}
/** 第 9 / 11 步：在 dropPos 加一个 LoRA加载器（真实的搜索框加节点），LoRA名称 下拉真点选 loraName。返回新节点的 id（字符串） */
async function addLoraViaSearch(page, step, dropPos, loraName, atGraph) {
  await stage(page, l3lStage(step), 'L3_lora');
  await placeGraphAt(page, dropPos, [620, 330]);
  const at = await page.call('toScreen', ...atGraph);
  const id = await addViaSearch(page, { x: at.x, y: at.y }, 'LoraLoaderModelOnly', dropPos);
  await settle(page, at.x + 150, at.y + 250);
  const v = await selectCombo(page, id, 'lora_name', loraName);
  await page.parkMouse(at.x + 150, at.y + 250);
  await page.call('nextFrame');
  console.log(`\n  LoRA名称 选成 ${v}`);
  return id;
}
/** 第 31 / 52 / 62 / 75 步：在 dropPos 加一个 浮点数 / 字符串（真实的搜索框加节点），「值」点一下、Ctrl+A、输 value、回车（真实输入）。above：放进裁剪框里它上面那个节点 */
async function addValueNodeShot(page, id, step, typeName, dropPos, value, { above, atGraph }) {
  await stage(page, l3lStage(step), 'L3_lora');
  await placeGraphAt(page, dropPos, [600, 420]);
  const at = await page.call('toScreen', ...atGraph);
  const nid = await addViaSearch(page, { x: at.x, y: at.y }, typeName, dropPos);
  await settle(page, at.x + 120, at.y + 300);
  await typeWidget(page, nid, 'value', value);
  const left = await settle(page, at.x + 120, at.y + 300);
  if (left.length) throw new Error('填完值后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ node: ${N(nid)}, above: ${N(above)}, v: ${W(nid, 'value')}, o: ${S(`${nid}-out-0`)}, value: P.widget(${nid}, 'value'), text: document.querySelector('[data-node-id="${nid}"]')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  ${typeName} ${nid}：值 ${JSON.stringify(r.value)}；${r.text}`);
  if (String(r.value) !== String(value)) throw new Error(`值填完是 ${JSON.stringify(r.value)}，不是 ${JSON.stringify(value)}`);
  return shot(page, cropAround(union(r.node, r.above), { pad: 90, minW: 900, minH: 600 }, VP), id, [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', `${nid}-out-0`))]);
}
/** 第 34 / 56 / 66 / 79 步：刚加的 创建列表（两个空口 + 列表 输出），连同它旁边那几个 浮点数 / 字符串 一起入镜 */
async function listAddedShot(page, id, step, listId, ids) {
  const { r, clip } = await focus(page, l3lStage(step), 'L3_lora', ids, `({ node: ${N(listId)}, in0: ${S(`${listId}-in-0`)}, in1: ${S(`${listId}-in-1`)}, out: ${S(`${listId}-out-0`)}, ${ids.filter((i) => i !== listId).map((n, i) => `n${i}: ${N(n)}`).join(', ')} })`, { pad: 120 });
  const slots = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${listId}').inputs.length`);
  const text = await page.evaluate(`document.querySelector('[data-node-id="${listId}"]')?.innerText.replace(/\\s+/g, ' ')`);
  if (slots !== 2 || !/input0/.test(text) || !/input1/.test(text) || !/列表/.test(text)) throw new Error(`刚加上的 创建列表 ${listId} 不对：${text}（口数 ${slots}）`);
  console.log(`\n  创建列表 ${listId}：${text}`);
  const col = await page.call('slotColor', `${listId}-out-0`);
  return shot(page, clip, id, [pinNear(r.in0, -14, '①', col, 'left'), pinNear(r.in1, 14, '②', col, 'left'), dotPin(r.out, '③', col)]);
}
/** 真实拖动：从 outKey 的输出圆点拖到 创建列表 第 slot 个口上松手，核对口数变成 expectSlots、那条输入的来源换了，再按 listPins 标（newKey：这一步新多出来的口） */
async function dragListLinkL3L(page, id, step, outKey, listId, slot, expectSlots, newKey = null) {
  await stage(page, l3lStage(step), 'L3_lora');
  const [o, t] = [outKey.split('-')[0], String(listId)];
  await centerOn(page, [o, t], { vw: VP });
  await blurWidget(page);
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(`${listId}-in-${slot}`)} })`);
  if (!d.out || !d.inn) throw new Error(`找不到 ${outKey} 或 ${listId}-in-${slot}`);
  const before = await page.evaluate(`app.graph.links.size`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(700);
  const st = JSON.parse(await page.evaluate(`JSON.stringify({ links: app.graph.links.size, slots: app.graph._nodes.find((n) => String(n.id) === '${t}').inputs.length, origin: String(app.graph.links.get(app.graph._nodes.find((n) => String(n.id) === '${t}').inputs[${slot}].link)?.origin_id), popups: window.__shot.overlays().length })`));
  if (st.links !== before + 1 || st.slots !== expectSlots || st.origin !== o || st.popups) throw new Error(`拖到 ${listId}-in-${slot} 之后连线 ${st.links}（应为 ${before + 1}）、口数 ${st.slots}（应为 ${expectSlots}）、来源 ${st.origin}（应为 ${o}）、弹层 ${st.popups}`);
  await page.parkMouse(Math.round(VP[0] / 2), VP[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(listId)}, out: ${S(outKey)}, inn: ${S(`${listId}-in-${slot}`)}${newKey ? `, neu: ${S(newKey)}` : ''} }`);
  const color = await page.call('slotColor', outKey) || await page.call('slotColor', `${listId}-out-0`);
  console.log(`\n  ${outKey} → ${listId}-in-${slot}：连线 ${st.links}，口数 ${st.slots}`);
  return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, VP), id, listPins(r, color));
}
/** 静态的「来源 → 创建列表 第 slot 个口」，newKey 是这一步新多出来的口（没有就不标 ③） */
async function listLinkShotL3L(page, id, step, outKey, listId, slot, newKey = null) {
  return linkShotL2(page, id, l3lStage(step), outKey, `${listId}-in-${slot}`, { extra: newKey ? { neu: S(newKey) } : {}, pins: listPins, name: 'L3_lora' });
}
/** 真实拖动：从 outKey 的输出圆点拖到空着的输入口 inKey 上松手（切换 → LoRA、LoRA → LoRA、VAE解码 → 绘制文字覆盖）。核对连线多一条、来源对了，outLinks 给了就核源输出接着几条 */
async function dragLinkShotL3L(page, id, step, outKey, inKey, { extraIds = [], outLinks = null, vw = VP, pad = 90 } = {}) {
  await stage(page, l3lStage(step), 'L3_lora');
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const scale = await spanScale(page, [o, t, ...extraIds], vw);
  await centerOn(page, [o, t, ...extraIds], { scale, vw, shift: [0, 40] });
  await blurWidget(page);
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(inKey)} })`);
  if (!d.out || !d.inn) throw new Error(`找不到 ${outKey} 或 ${inKey}`);
  const probe = `(() => { const g = app.graph; const ti = g._nodes.find((n) => String(n.id) === '${t}').inputs[${inKey.split('-')[2]}]; const l = ti.link; return { links: g.links.size, target: l == null ? null : String(g.links.get(l).origin_id), outLinks: (g._nodes.find((n) => String(n.id) === '${o}').outputs[${outKey.split('-')[2]}].links || []).length, popups: window.__shot.overlays().length }; })()`;
  const pre = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (pre.target != null) throw new Error(`${inKey} 上已经有线了（来自 ${pre.target}），这一步是接到空口上`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(700);
  const post = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (post.links !== pre.links + 1 || post.target !== o || post.popups) throw new Error(`拖到 ${inKey} 上松手后不对：连线 ${pre.links}→${post.links}，来源 ${post.target}（应为 ${o}），弹层 ${post.popups}`);
  if (outLinks != null && post.outLinks !== outLinks) throw new Error(`${outKey} 现在接着 ${post.outLinks} 条线，不是 ${outLinks}`);
  console.log(`\n  ${outKey} → ${inKey}：连线 ${post.links}${outLinks != null ? `，${outKey} 接着 ${post.outLinks} 条` : ''}`);
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || await page.call('typeColor', '*');
  const ps = r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return shot(page, cropAround(union(...flatten(r)), { pad, minW: 900, minH: 600 }, vw), id, ps);
}
/** 第 38 / 61 / 71 / 84 步：把 outId 的「列表」拖到 nodeId 的控件行上（真实拖动，控件变成输入口） */
async function dragToWidgetShot(page, id, step, outId, nodeId, widgetName, { vw = VP } = {}) {
  await stage(page, l3lStage(step), 'L3_lora');
  const scale = await spanScale(page, [outId, nodeId], vw);
  await centerOn(page, [outId, nodeId], { scale, vw, shift: [0, 90] }); // 往下挪一点，裁剪框顶上别把 Run 栏截进来
  await blurWidget(page);
  const before = await page.evaluate(`String(window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)}))`);
  const a = await dragToWidget(page, `${outId}-out-0`, nodeId, widgetName);
  const r = await rects(page, `({ a: ${N(outId)}, b: ${N(nodeId)}, out: ${S(`${outId}-out-0`)}, inn: ${S(a.key)} })`);
  await page.parkMouse(r.b.x - 220, r.b.y + r.b.h + 160); // 停在目标节点左下方的空白处，别让悬停手柄入镜
  await page.call('nextFrame');
  console.log(`\n  「${widgetName}」变成输入口：${a.key}（原来是 ${before}）；数字框 ${a.value}，下拉 ${a.combo}`);
  if (a.combo || a.value !== null) throw new Error(`松手后「${widgetName}」还能编辑：${JSON.stringify(a)}`);
  return shot(page, cropAround(union(r.a, r.b), { pad: 90, minW: 900, minH: 600 }, vw), id, [dotPin(r.out, '①', await page.call('slotColor', `${outId}-out-0`)), dotPin(r.inn, '②', await page.call('slotColor', a.key), 'left')]);
}
/** 一列节点上下排着的近景（第 32–33 / 53–55 / 63–65 / 76–78 步）：step 那一步的工作流里 ids 中有的节点 */
async function columnShotL3L(page, id, step, ids = FLOATS_SWEEP, { mark = null } = {}) {
  const wf = l3lStage(step);
  const present = ids.filter((i) => wf.nodes.some((n) => n.id === i));
  const { r, clip } = await focus(page, wf, 'L3_lora', present, `({ ${present.map((n, i) => `n${i}: ${N(n)}`).join(', ')} })`, { pad: 90 });
  return shot(page, clip, id, mark ? mark(r) : []);
}
/** 第 49 / 89 / 90 步：拔线（真实拖动：按住 模型强度 的输入圆点拖到空白处松手 → 搜索框 → Esc → 数字框回来）。pair 为真拍两幅拼（左搜索框开着、右 Esc 之后），否则只拍 Esc 之后 */
async function unplugShot(page, id, step, nodeId, { pair, expect = '0.80' } = {}) {
  await stage(page, l3lStage(step), 'L3_lora');
  // 搜索框（约 896 × 750）弹在视口正中、和松手点无关：用 2900 宽的视口，把节点摆到视口左边（离左侧栏远一点，裁剪框才不把侧栏截进来），搜索框就不盖它
  const vw = VP_L2;
  await centerOn(page, [nodeId], { vw, shift: [-900, -200] });
  await page.call('nextFrame');
  const n = await rects(page, `({ n: ${N(nodeId)}, dot: ${S(`${nodeId}-in-${STRENGTH_SLOT}`)} })`);
  if (!n.dot) throw new Error(`节点 ${nodeId} 上没有 模型强度 的输入圆点（这一步它应该接着列表）`);
  const linksBefore = await page.evaluate(`app.graph.links.size`);
  // 松手点选节点右下方远处的空白（按图坐标挑：扫强度列表和风格列表之间的空档、LoRA加载器 上方、角色那列 创建列表 右边），落在节点上不会弹搜索框。
  // 第 88 步时节点右上方是 绘制文字覆盖、右下方近处是角色那列 浮点数，第 89 步再往下是风格那列的 创建列表
  let blank = null;
  for (const g of [[2620, 950], [2300, 150], [3400, 860]]) {
    const p = await page.call('toScreen', g[0], g[1]);
    const onNode = await page.evaluate(`!!document.elementFromPoint(${Math.round(p.x)}, ${Math.round(p.y)})?.closest('[data-node-id]')`);
    if (!onNode && p.x > 60 && p.x < vw[0] - 20 && p.y > 60 && p.y < 1150) { blank = p; break; }
  }
  if (!blank) throw new Error(`节点 ${nodeId} 附近找不到能松手的空白处`);
  const u = await unplugDrag(page, nodeId, STRENGTH_SLOT, blank);
  const sb = u.search;
  if (sb.x < n.n.x + n.n.w + 20) throw new Error(`搜索框盖住了节点 ${nodeId}：${JSON.stringify({ sb, n: n.n })}`);
  let leftPng = null;
  if (pair) {
    const clipA = { x: Math.floor(n.n.x - 130), y: Math.floor(Math.min(n.n.y, sb.y) - 70), width: Math.ceil(Math.max(blank.x, sb.x + sb.w + 40) - n.n.x + 130), height: Math.ceil(Math.max(blank.y, sb.y + sb.h + 40) - Math.min(n.n.y, sb.y) + 70) };
    if (clipA.x + clipA.width > vw[0] || clipA.y < 0) throw new Error(`搜索框伸出视口了：${JSON.stringify(sb)}`);
    leftPng = await shot(page, clipA, id, [dotPin(n.dot, '①', await page.call('slotColor', `${nodeId}-in-${STRENGTH_SLOT}`), 'left'), pin(sb.x + sb.w - 24, sb.y + 22, '②', C.amber)]);
  }
  await escapeSearch(page, { linksBefore, nodeId, inputSlot: STRENGTH_SLOT });
  await page.parkMouse(n.n.x - 200, n.n.y + n.n.h + 200);
  await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(nodeId)}, row: ${W(nodeId, 'strength_model')}, value: document.querySelector('[data-node-id="${nodeId}"] [data-widget-name="strength_model"] input')?.value })`);
  console.log(`\n  拔掉之后 模型强度：${JSON.stringify(r.value)}`);
  if (r.value !== expect) throw new Error(`拔掉之后 模型强度 的数字框显示 ${JSON.stringify(r.value)}，不是 ${expect}`);
  const right = await shot(page, cropAround(n.n, { pad: 100, minW: 900, minH: 600 }, vw), id, [...rowPin(r.row, pair ? '③' : '①', C.green)]);
  return pair ? stitchPair(leftPng, right) : right;
}
/** models\\loras\\ 的文件列表（照 l3-input-folder 的办法生成，不是文件管理器截图）：ComfyUI-Shared 下 models 里的几个文件夹，loras 里四个文件，这一课放的两个框出 */
function lorasFolderHtml({ files, folders }) {
  const fmt = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;
  const p = (n) => String(n).padStart(2, '0');
  const stampOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const code = 'font-family:Consolas,monospace;color:#ffd479;';
  const td = 'padding:12px 18px;border-bottom:1px solid #2a2a2e;';
  const th = 'padding:10px 18px;border-bottom:1px solid #2a2a2e;text-align:left;font-weight:400;color:#8f8f99;font-size:18px;';
  const folderIcon = '<svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
  const fileIcon = (color) => `<svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><rect x="3" y="4" width="18" height="16" rx="2" fill="${color}"/><path fill="#fff" opacity=".9" d="M8 8h8v2H8zm0 4h8v2H8zm0 4h5v2H8z"/></svg>`;
  const NEW = { 'Maya-A1_v1.safetensors': '这一课放的：角色 LoRA', 'anima-greg-rutkowski-style.safetensors': '这一课放的：风格 LoRA' };
  const folder = (name, note) => `<tr><td style="${td}">${folderIcon}<span style="font-size:23px;${name === 'loras' ? 'color:#fff;font-weight:700;' : ''}">${name}</span><span style="margin-left:22px;font-size:20px;color:#d6d6dd;">${note}</span></td><td style="${td}color:#a9a9b4;font-size:19px;">${stampOf(folders[name])}</td><td style="${td}color:#a9a9b4;font-size:19px;">文件夹</td><td style="${td}"></td></tr>`;
  const file = (f) => {
    const isNew = NEW[f.name];
    return `<tr${isNew ? ' style="outline:4px solid #7ee2a8;outline-offset:-4px;"' : ''}><td style="${td}">${fileIcon(isNew ? '#7ee2a8' : '#6ea8fe')}<span style="font-size:23px;">${f.name}</span>${isNew ? `<span style="margin-left:14px;font-size:17px;font-weight:700;color:#141414;background:#7ee2a8;border-radius:8px;padding:2px 10px;vertical-align:3px;">${isNew}</span>` : f.name.startsWith('anima-turbo') ? '<span style="margin-left:14px;font-size:17px;color:#d6d6dd;">准备课放的：Turbo LoRA</span>' : ''}</td><td style="${td}color:#a9a9b4;font-size:19px;">${stampOf(f.mtimeMs)}</td><td style="${td}color:#a9a9b4;font-size:19px;">Safetensors 模型</td><td style="${td}color:#a9a9b4;font-size:19px;text-align:right;">${fmt(f.size)}</td></tr>`;
  };
  const crumb = (names) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-bottom:none;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">${folderIcon}${names.map((n, i) => `<span>${n}</span>${i < names.length - 1 ? '<span style="color:#666;">›</span>' : ''}`).join('')}</div>`;
  const table = (rows) => `<table style="width:100%;border-collapse:collapse;border:1px solid #333;border-radius:0 0 12px 12px;background:#1b1b1f;"><tr><th style="${th}">名称</th><th style="${th}">修改日期</th><th style="${th}">类型</th><th style="${th}text-align:right;">大小</th></tr>${rows}</table>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1560px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">模型目录：把两个 LoRA 文件放进 ComfyUI-Shared\\models\\loras</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 24px;line-height:1.6;">准备课下 Turbo LoRA 的地方就是这里：<code style="${code}">ComfyUI-Shared</code> 下的 <code style="${code}">models</code> 文件夹里，<code style="${code}">loras</code> 放 LoRA 文件。这一课放进去 <code style="${code}">Maya-A1_v1.safetensors</code>（角色 LoRA）和 <code style="${code}">anima-greg-rutkowski-style.safetensors</code>（风格 LoRA）两个；风格这个和 Turbo LoRA 来自同一个 Hugging Face 仓库 Anima-Official-LoRAs，角色那个来自社区仓库 anima-base-1-loras。放好后回到画布，在空白处点一下、按 <code style="${code}">R</code>。这是按实际放的文件生成的列表，不是文件管理器的截图。</div>
    ${crumb(['ComfyUI-Shared', 'models'])}${table([folder('loras', 'LoRA 文件放这里'), folder('diffusion_models', '主模型'), folder('text_encoders', '文本编码器'), folder('vae', 'VAE')].join(''))}
    <div style="height:28px;"></div>
    ${crumb(['ComfyUI-Shared', 'models', 'loras'])}${table(files.map(file).join(''))}</div></body></html>`;
}
// ---- 真出图（03-02）：产物 output/Anima/L3_lora_0000N_.png，每张拍完就删 ----
const l3lProducts = [];
/** 摆好某一步的 L3_lora（Ctrl+B 那几张用 l3lStage 里摆好的 mode 4），点 Run 栏「运行」，进度条出来时截一张（progressNode：等到这个节点在跑才截）；跑完把产物读进来当 resultId，
 *  在 figures-out/<resultId>/ 留 PNG 加 .api.json / .workflow.json；ref 给了就逐字节比；expect 核 prompt 里的连线来源（links：[节点, 输入, 来源节点]）、不存在的节点（absent）、布尔值（bool）。产物拍完删 */
async function l3lRunShot(page, id, step, { resultId = id, progressId = id, minProgress = 0.4, progressNode = null, ref = null, extraNodes = [], expect = null } = {}) {
  await assertQueueEmpty();
  await stage(page, l3lStage(step), 'L3_lora');
  await page.call('place', L3L_SCALE, ...L3L_ANCHOR);
  await page.call('nextFrame');
  await settle(page, 1400, 1100);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  let png = null;
  if (progressId) {
    const t0 = Date.now();
    const want = progressNode == null ? null : String(progressNode);
    while (Date.now() - t0 < 240000) {
      const st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`));
      if (st.p >= minProgress && (want == null || st.n === want)) break;
      await sleep(120);
    }
    if (want != null && (await page.evaluate(`window.__shotProgressNode`)) !== want) throw new Error(`没等到节点 ${want} 的进度条`);
    await assertOneActiveTask(page);
    await hideOverlays(page, 1500);
    await page.call('nextFrame');
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: ${N(31)}, more: [${extraNodes.map((n) => N(n)).join(', ')}] }`);
    png = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks, ...st.more.filter(Boolean)), { pad: 90, minW: 900, minH: 600 }, VP_L3L), progressId);
  }
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  if (!/^L3_lora_\d+_\.png$/.test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/L3_lora_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  }
  const out = readFileSync(local);
  const texts = pngTexts(out);
  await removeProduct(local); // 先删产物再核对，核对失败也不留在服务端
  l3lProducts.push(`${file.subfolder}/${file.filename}`);
  if (expect) {
    const api = JSON.parse(texts.prompt);
    const src = (nid, input) => { const v = api[String(nid)]?.inputs?.[input]; return Array.isArray(v) ? String(v[0]) : v == null ? null : String(v); };
    const bad = [];
    for (const [nid, input, from] of expect.links || []) { const got = src(nid, input); if (got !== String(from)) bad.push(`${nid}.${input} 来自 ${got}，不是 ${from}`); }
    for (const nid of expect.absent || []) if (api[String(nid)]) bad.push(`${nid} 不该在 prompt 里（忽略着）`);
    if (expect.bool != null && api['43']?.inputs?.value !== expect.bool) bad.push(`布尔值 是 ${JSON.stringify(api['43']?.inputs?.value)}，不是 ${expect.bool}`);
    if (bad.length) throw new Error(`${id} 的 prompt 里连线不对：${bad.join('；')}`);
    console.log(`\n  prompt 核过：${(expect.links || []).map(([n, i, f]) => `${n}.${i}←${f}`).join(' ')}${expect.absent?.length ? `；不在：${expect.absent.join(',')}` : ''}${expect.bool != null ? `；布尔值 ${expect.bool}` : ''}`);
  }
  if (resultId) {
    mkdirSync(join(ROOT, 'figures-out', resultId), { recursive: true });
    writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}_00001_.png`), out);
    if (texts.prompt) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.api.json`), texts.prompt);
    if (texts.workflow) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.workflow.json`), texts.workflow);
    console.log(`\n  产物已存 figures-out/${resultId}/（PNG ${pngSize(out).width}×${pngSize(out).height}，嵌 ${Object.keys(texts).join(' / ')}）`);
  }
  return { png, extra: resultId && resultId !== progressId ? { [resultId]: out } : {}, compare, file: `${file.subfolder}/${file.filename}` };
}
// ---- 实验记录本（03-02 的五张是逐张累积的） ----
/** 第 29 / 89 步的四行、第 43 步的三行、第 47 步「由此扫描」的三行 */
const LAB_FILE_L3L = 'Anima/L3_lora';
const LAB_VALUES_L3L_FOUR = 'aesthetic-v1.1\naesthetic-v1.1 + greg 0.8\naesthetic-v1.1 + maya 1.0\naesthetic-v1.1 + greg 0.8 + maya 1.0';
const LAB_VALUES_L3L_SWEEP = 'aesthetic-v1.1 + greg 0.6\naesthetic-v1.1 + greg 0.8\naesthetic-v1.1 + greg 1.0';
const LAB_VALUES_L3L_TURBO = 'base-v1.0 + turbo-lora 1.0 + greg 0.6\nbase-v1.0 + turbo-lora 1.0 + greg 0.8\nbase-v1.0 + turbo-lora 1.0 + greg 1.0';
const withBase = (rows) => rows.map((r) => ({ steps: '30', cfg: '4', denoise: '1', file: LAB_FILE_L3L, ...r }));
const LAB_ROWS_L3L_FOUR = withBase([
  { purpose: 'Ctrl+B 四张对照', result: '都不挂：脸还是 Aesthetic 的，头发盖住一只眼' }, { purpose: 'Ctrl+B 四张对照', result: '只挂风格：镜头拉远，笔触偏油画，脸没变' },
  { purpose: 'Ctrl+B 四张对照', result: '只挂角色：脸换成 Maya，画法变平涂粗线' }, { purpose: 'Ctrl+B 四张对照', result: '都挂：脸是 Maya 的，光是风格的，没打架，选它' },
]);
const LAB_ROWS_L3L_SWEEP = withBase([
  { purpose: '风格 LoRA 强度', result: '0.6：还像原来那张，镜头近' }, { purpose: '风格 LoRA 强度', result: '0.8：镜头拉远，背景多了，选它' }, { purpose: '风格 LoRA 强度', result: '1.0：另一幅画，树和天占大半' },
]);
const LAB_ROWS_L3L_TURBO = [
  { purpose: 'Turbo 试稿扫强度', result: '8 步带得住风格，更亮更平，选 0.8' }, { purpose: 'Turbo 试稿扫强度', result: '同上，镜头更远' }, { purpose: 'Turbo 试稿扫强度', result: '同上，背景最多' },
].map((r) => ({ steps: '8', cfg: '1', denoise: '1', file: LAB_FILE_L3L, ...r }));
const LAB_ROWS_L3L_GRID = withBase([
  { purpose: '两个列表按位置配对，一次出四宫格', result: '左上都不挂，和第 18 步那张一样' }, { purpose: '两个列表按位置配对，一次出四宫格', result: '右上只挂风格' },
  { purpose: '两个列表按位置配对，一次出四宫格', result: '左下只挂角色' }, { purpose: '两个列表按位置配对，一次出四宫格', result: '右下都挂，四格和 Ctrl+B 四张一样' },
]);
/** 课文第 29 → 43 → 47 → 89 → 94 步的实验记录本：四行（生成扫描）、三行（生成扫描）、三行（最后一行「由此扫描」，steps 8 / cfg 1）、四行（生成扫描）、今日基线 */
async function labL3L(page, upto) {
  await openSite(page);
  const rowCount = () => page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  const fill = async (from, rows) => {
    for (const [i, row] of rows.entries()) {
      const tr = `.lab-table tbody tr:nth-child(${from + i + 1})`;
      await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
      await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
      await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
      for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
    }
  };
  // 第 29 步：四行
  await labScan(page, 'model', LAB_VALUES_L3L_FOUR);
  await fill(0, LAB_ROWS_L3L_FOUR);
  let rows = 4;
  if (upto >= 43) {
    await labScan(page, 'model', LAB_VALUES_L3L_SWEEP);
    await fill(rows, LAB_ROWS_L3L_SWEEP);
    rows += 3;
  }
  if (upto >= 47) {
    // 第 47 步：强度三行的最后一行点「由此扫描」，再生成三行（新行带着上一行的 30 和 4，要改成 8 和 1）
    const b = await page.evaluate(`(() => { const P = window.__shot; const tr = document.querySelector('.lab-table tbody tr:nth-child(${rows})'); const btn = [...tr.querySelectorAll('button')].find((x) => x.innerText.trim() === '由此扫描'); return btn ? P.center(btn) : null; })()`);
    if (!b) throw new Error(`第 ${rows} 行上没有「由此扫描」按钮`);
    await page.click(b.x, b.y);
    await sleep(500);
    const pressed = await page.evaluate(`document.querySelector('.lab-table tbody tr:nth-child(${rows}) button[aria-pressed]')?.getAttribute('aria-pressed')`);
    if (pressed !== 'true') throw new Error(`点「由此扫描」之后按钮没按下（aria-pressed=${pressed}）`);
    console.log(`\n  点「由此扫描」之后：${await page.evaluate(`document.querySelector('.lab-scan .muted')?.innerText.replace(/\\s+/g, ' ')`)}`);
    await labScan(page, 'model', LAB_VALUES_L3L_TURBO);
    await fill(rows, LAB_ROWS_L3L_TURBO);
    rows += 3;
  }
  if (upto >= 89) {
    await labScan(page, 'model', LAB_VALUES_L3L_FOUR);
    await fill(rows, LAB_ROWS_L3L_GRID);
    rows += 4;
  }
  if (upto >= 94) {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(1)';
    for (const [label, v] of [['模型 / LoRA', 'aesthetic-v1.1 + greg 0.8 + maya 1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', 'Ctrl+B 四张里都挂那张最好：脸是 Maya 的，光和背景是风格的；Turbo 试稿 8 / 1 带得住风格']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  await page.evaluate(`document.activeElement?.blur?.(); true`); // 最后填的那个输入框别带着焦点圈入镜
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}`);
  return st;
}


// ---------- 03-03 步骤图的辅助函数（上面的 t2t-* 条目引用；各步的工作流状态在 t2t-stage.mjs） ----------
/** 走真实路径的几张（侧栏「工作流」点 L1、右键「另存为」、Ctrl+S 存 T2T）：学习者的 L1.json 放进服务端 workflows/，拍完连 L1_subgraph.json / T2T.json 一起删 */
const T2T_SERVER_FILES = ['L1.json', 'L1_subgraph.json', 'T2T.json'];
/** 作者机器上已有的蓝图（review-library 那张 2026-11-28 发布留下的）：发布 Anima T2T 之前挪开，拍完放回；我们自己发布的那份存成 T2T_BP_OURS 给第 34 步起的几张装进节点库 */
const T2T_BP_SERVER = join(process.env.COMFYUI_USER_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Installs/ComfyUI/ComfyUI/user/default', 'subgraphs', 'Anima T2T.json');
const T2T_BP_AUTHOR = join(ROOT, 'figures-out', 'coldrun', 'l3bxx', 'baseline', 'Anima-T2T-p22.json');
const T2T_BP_OURS = join(ROOT, 'figures-out', 'coldrun', 'l3bxx', 'baseline', 'Anima-T2T-22.json');
const T2T_BP_SHA = '68c229a0a3da8089490d02a61bd35806977a0e46b8bded93b748f4259ce45eca';
let t2tAuthorMoved = false;
/** FIGURES 的 before 钩子：放学习者的 L1.json；moveAuthor 为真把作者的 Anima T2T.json 挪开（核 sha256）；blueprint 为真再把我们发布的蓝图装进节点库（先拍 t2t-publish-toast） */
async function installT2T({ moveAuthor = false, blueprint = false } = {}) {
  const before = await listWorkflows();
  const clash = [...T2T_SERVER_FILES, 'L2.json', 'L2_label.json', 'L3.json', 'L3_lora.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  writeFileSync(join(USER_DIR, 'workflows', 'L1.json'), JSON.stringify(learnerL1()));
  const subs = await (await fetch(`${COMFY}/api/userdata?dir=subgraphs&recurse=true&split=false`)).json();
  if (moveAuthor || blueprint) {
    if (subs.includes('Anima T2T.json')) {
      const s = sha256Sync(T2T_BP_SERVER);
      if (s !== T2T_BP_SHA) throw new Error(`subgraphs/Anima T2T.json 的 sha256 是 ${s}，不是作者那份（${T2T_BP_SHA.slice(0, 8)}…），不动它`);
      copyFileSync(T2T_BP_SERVER, T2T_BP_AUTHOR); rmSync(T2T_BP_SERVER); t2tAuthorMoved = true;
    } else if (!t2tAuthorMoved && existsSync(T2T_BP_AUTHOR)) throw new Error('subgraphs/ 里没有 Anima T2T.json 但 baseline/Anima-T2T-p22.json 在：上一次没放回？先核 sha256 再手动放回');
    if (blueprint) {
      if (!existsSync(T2T_BP_OURS)) throw new Error(`${T2T_BP_OURS.replace(ROOT + '/', '')} 不在：先拍 t2t-publish-toast（它发布一次并存下蓝图）`);
      copyFileSync(T2T_BP_OURS, T2T_BP_SERVER);
    }
  }
}
/** FIGURES 的 after 钩子：删放进去的和另存 / Ctrl+S 写出来的工作流；删我们自己发布的蓝图、把作者的放回（核 sha256）；核对 workflows/ 列表回到开跑前 */
async function removeT2T() {
  for (const f of T2T_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
  if (t2tAuthorMoved) {
    if (existsSync(T2T_BP_SERVER)) {
      // 还是我们发布的那份（结构一样）才删；作者的本来就不在
      rmSync(T2T_BP_SERVER);
    }
    copyFileSync(T2T_BP_AUTHOR, T2T_BP_SERVER); rmSync(T2T_BP_AUTHOR);
    const s = sha256Sync(T2T_BP_SERVER);
    if (s !== T2T_BP_SHA) throw new Error(`作者的 Anima T2T.json 放回后 sha256 是 ${s}，不是 ${T2T_BP_SHA}`);
    t2tAuthorMoved = false;
    console.log('\n  作者的 Anima T2T.json 已放回（sha256 ' + s.slice(0, 8) + '…）');
  }
}
/** 第 1 步：像学习者一样点侧栏「工作流」、点列表里的 L1（19 个节点），面板留着不收，右侧面板也留着（第 4 步要说 保存图像 在它后面）。返回面板、那一行、画布包围盒、标签页 */
async function openL1PanelT2T(page) {
  await hideOverlays(page);
  await page.call('rightPanel', true);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'L1', 19);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow('L1'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, toggle: P.domRect(${JSON.stringify(SIDE_WORKFLOWS)}) }; })()`);
  if (!/L1\.json$/.test(r.active || '') || r.nodes !== 19 || !r.row || !r.panel?.w) throw new Error(`点列表里的 L1 后画布不是上一课的 19 个节点：${JSON.stringify(r)}`);
  return r;
}
/** 收起「工作流」面板（点它右上角的 ×，真实点击），核对列表没了 */
async function closeSidebarPanel(page) {
  const x = await rects(page, `P.center('[data-testid=workflows-sidebar] [data-testid=sidebar-close-button]')`);
  if (!x) throw new Error('「工作流」面板右上角没有 ×');
  await page.click(x.x, x.y); await sleep(800);
  if (await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`)) throw new Error('点 × 之后「工作流」面板没收起');
}
/** 第 3–5 步的开头：第 1–3 步真实做一遍（打开 L1、另存为 L1_subgraph、点 × 收面板），返回画布包围盒和侧栏「工作流」按钮 */
async function l1SavedAndPanelClosed(page) {
  await openL1PanelT2T(page);
  await saveAsTab(page, 'L1', 'L1_subgraph');
  await openWorkflowPanel(page);
  await closeSidebarPanel(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { all: P.rectOf(b), toggle: P.domRect(${JSON.stringify(SIDE_WORKFLOWS)}), active: app.extensionManager.workflow.activeWorkflow?.path, tabs: P.tabs(), panel: P.t2tPanelRect() }; })()`);
  if (!/L1_subgraph\.json$/.test(r.active || '')) throw new Error('另存为之后当前标签页不是 L1_subgraph：' + JSON.stringify(r));
  return r;
}
/** 第 5 步做完时的视图（2026-12-03 真实路径量的：「适应视图」之后 scale 0.4205、offset [809.7, 734]，往左拖 150 px 后 offset [453.1, 734]） */
const T2T_L1_VIEW = { scale: 0.4205, screen: [190.5, 308.6] };
/** 第 6–9 步的开头：摆好第 5 步做完的 L1_subgraph（右面板开着，要显示「选中了 N 个节点」） */
async function l1AfterStep5(page) {
  await stage(page, t2tStage(5), 'L1_subgraph', { panel: true });
  await page.call('place', T2T_L1_VIEW.scale, [0, 0], T2T_L1_VIEW.screen); await page.call('nextFrame');
  await blurWidget(page);
}
/** 第 6–8 步：全选（真按 Ctrl+A）、按住 Shift 点标题栏（modifiers 8），核对右侧面板的「选中了 N 个节点」，截选区（白边 + 虚线框）+ 工具栏 + 右面板标题。
 *  want：这一步做完该选中几个；shift / then：要按住 Shift 点掉的节点；pins(r)：额外标注（r.target 是点掉的那个节点的标题） */
async function selectionShot(page, id, { want, shift = null, then = null, pins = null }) {
  await l1AfterStep5(page);
  await clickBlank(page, 1000, 860);
  await page.key('a', { ctrl: true }); await sleep(900);
  let sel = JSON.parse(await page.evaluate(`JSON.stringify(window.__shot.selectedIds())`));
  if (sel.length !== 19) throw new Error(`Ctrl+A 之后选中 ${sel.length} 个，不是 19`);
  let target = null;
  for (const nid of [shift, then].filter(Boolean)) {
    target = await rects(page, `({ t: P.titleRect(${nid}), n: ${N(nid)} })`);
    if (!target.t) throw new Error(`画布上没有节点 ${nid}`);
    await page.click(target.t.x + target.t.w / 2 + 24, target.t.y + target.t.h / 2, { modifiers: 8 }); await sleep(700);
    sel = JSON.parse(await page.evaluate(`JSON.stringify(window.__shot.selectedIds())`));
    const expectN = 19 - [shift, then].filter(Boolean).indexOf(nid) - 1;
    if (sel.length !== expectN || sel.includes(String(nid))) throw new Error(`Shift 点 ${nid} 之后选中 ${sel.length} 个（应为 ${expectN}），选区里还有它？`);
  }
  const r = await rects(page, `({ ids: P.selectedIds(), note: P.textRect(/选中了 \\d+ 个节点/), tb: ${toolbox()}, panel: P.t2tPanelRect() })`);
  const box = union(...await Promise.all(r.ids.map((i) => rects(page, N(i)))));
  console.log(`\n  选中 ${r.ids.length} 个；右面板「${r.note?.text}」；工具栏 ${r.tb.buttons.length} 个按钮 ${r.tb.buttons.map((b) => b.aria).join(' / ')}`);
  if (r.ids.length !== want || r.note?.text !== `选中了 ${want} 个节点`) throw new Error(`选中数 / 右面板文字不对：${JSON.stringify({ n: r.ids.length, note: r.note?.text })}`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  if (!id) return { ...r, box, target: target?.t };
  return shot(page, cropAround(union(box, r.tb.rect, r.note), { pad: 36, minW: 1300, minH: 560 }, VP), id, [
    { kind: 'box', x: r.tb.rect.x - 4, y: r.tb.rect.y - 4, w: r.tb.rect.w + 8, h: r.tb.rect.h + 8, color: C.amber },
    { kind: 'box', x: r.note.x - 10, y: r.note.y - 8, w: r.note.w + 20, h: r.note.h + 16, color: C.amber },
    ...(pins ? pins({ ...r, box, target: target?.t }) : []),
  ]);
}
/** 选区工具栏：矩形和每个按钮的 aria-label / 矩形 / 是否被别的东西盖住 */
const toolbox = () => `(() => { const P = window.__shot; const t = document.querySelector('[data-testid=selection-toolbox]'); if (!t) return null; return { rect: P.rect(t), buttons: [...t.querySelectorAll('button')].map((b) => { const r = P.rect(b); const el = document.elementFromPoint(r.x + r.w / 2, r.y + r.h / 2); return { aria: b.getAttribute('aria-label'), r, covered: el !== b && !b.contains(el) }; }) }; })()`;
/** 在空白画布上点一下（先核那个点上没有节点 / 按钮 / 弹层） */
async function clickBlank(page, x, y) {
  const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${x}, ${y}); return el ? (el.closest('[data-node-id]') ? 'node' : el.closest('button, [role=dialog], input, textarea, select') ? 'control' : 'canvas') : 'none'; })()`);
  if (hit !== 'canvas') throw new Error(`(${x}, ${y}) 不是空白画布（是 ${hit}）`);
  await page.click(x, y); await sleep(500);
}
/** 整幅画布（03-03）：L1_subgraph 的三个节点跨 2834 图坐标宽，便签在子图右下；2100×1100 的视口、scale 0.6，图坐标 (-400, -60) 落在 (100, 80)，面板开着也放得下 */
const T2T_WHOLE_SCALE = 0.6, T2T_WHOLE_ANCHOR = [[-400, -60], [100, 80]];
const T2T_BLANK = [1200, 900];
/** 整幅画布里要读的矩形：三个节点、便签、右面板 */
const t2tCanvasRects = async (page) => rects(page, `({ rs: ${N(RS_ID)}, sg: ${N(SG_ID)}, save: ${N(SAVE_ID)}, note: ${N(NOTE_ID)}, panel: (() => { const r = P.t2tPanelRect(); return r && r.w < 400 ? r : { x: innerWidth }; })(), scale: app.canvas.ds.scale, zoom: P.textRect(/^\\d+%$/) })`);
const t2tWholeClip = (s, vw) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(vw[0], Math.ceil(Math.max(s.save.x + s.save.w, (s.note?.right ?? 0)) + 60)) - CANVAS_MIN.x, height: Math.min(vw[1], Math.ceil(Math.max(s.sg.y + s.sg.h, s.note?.bottom ?? 0, s.rs.y + s.rs.h) + 70)) - CANVAS_MIN.y });
/** 近景：摆好画面、把 nodeIds 的中心摆到视口中心偏 shift 处（scale 默认 1），读矩形、裁剪 */
async function focusT2T(page, wf, nodeIds, rectExpr, { scale = 1, pad = 80, shift = [0, 0], panel = false } = {}) {
  await stage(page, wf, 'L1_subgraph', { panel });
  await centerOn(page, nodeIds, { scale, shift });
  await blurWidget(page);
  const r = await rects(page, rectExpr);
  return { r, clip: cropAround(union(...flatten(r)), { pad, minW: 900, minH: 600 }, VP) };
}
/** 点子图节点的标题栏选中它（真实点击），返回节点矩形、工具栏（含每个按钮） */
async function selectSubgraph(page, title, id = SG_ID) {
  await page.click(title.x + title.w / 2, title.y + title.h / 2); await sleep(700);
  const s = await rects(page, `({ node: ${N(id)}, tb: ${toolbox()}, sel: P.selectedIds() })`);
  if (s.sel.length !== 1 || String(s.sel[0]) !== String(id) || !s.tb) throw new Error('点标题栏之后子图没被单独选中 / 没有工具栏：' + JSON.stringify(s));
  return s;
}
/** 点「编辑子图组件」（真实点击），等右面板换成两栏。返回面板矩形、两栏每行的文字 / 矩形 / 眼睛按钮 */
async function openEditor(page, wf) {
  const { r } = await focusT2T(page, wf, [SG_ID], `({ sg: ${N(SG_ID)}, title: P.titleRect(${SG_ID}) })`, { scale: 1, shift: [-330, 0], panel: true });
  const s = await selectSubgraph(page, r.title);
  const edit = s.tb.buttons.find((b) => b.aria === '编辑子图组件');
  if (!edit || edit.covered) throw new Error('工具栏上没有可点的「编辑子图组件」：' + JSON.stringify(s.tb.buttons.map((b) => b.aria)));
  await page.click(edit.r.x + edit.r.w / 2, edit.r.y + edit.r.h / 2); await sleep(1200);
  const rows = await editorRows(page);
  if (!rows.shown.length || !rows.hidden.length) throw new Error('点「编辑子图组件」之后右面板没有两栏：' + JSON.stringify(rows));
  return rows;
}
/** 「编辑子图组件」面板里的行：每行文字、矩形、右边的按钮（隐藏栏是闭着的眼睛，显示栏前几行禁用） */
const editorRows = (page) => page.evaluate(`(() => { const P = window.__shot; const rows = (sec) => [...document.querySelectorAll('[data-testid=' + sec + '] [data-testid=subgraph-widget-item]')].map((e) => { const b = e.querySelector('[data-testid=subgraph-widget-toggle]'); return { text: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e), btn: b ? { r: P.rect(b), disabled: b.disabled } : null }; }); const panel = P.t2tPanelRect(); return { shown: rows('subgraph-editor-shown-section'), hidden: rows('subgraph-editor-hidden-section'), panel }; })()`);
/** 在右面板上滚轮（真实的滚轮）：deltaY 像素（正的往下），99999 表示滚到底。返回 { scrollTop, max } */
async function scrollPanel(page, deltaY) {
  const sc = await rects(page, `(() => { const P = window.__shot; const sec = document.querySelector('[data-testid=subgraph-editor-hidden-section]'); let el = sec; while (el && !(el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement; if (!el) return null; const r = P.rect(el); return { x: r.x + r.w / 2, y: Math.max(r.y, 100) + Math.min(200, r.h / 2), scrollTop: el.scrollTop, max: el.scrollHeight - el.clientHeight }; })()`);
  if (!sc) throw new Error('右面板里找不到能滚动的列表');
  // 负数往上滚（04-01 第 19 步点完眼睛把面板滚回顶上，看那一行跳到了「节点上显示」栏）
  const notches = Math.abs(deltaY) >= 99999 ? 20 : Math.ceil(Math.abs(deltaY) / 120);
  for (let i = 0; i < notches; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(sc.x), y: Math.round(sc.y), deltaX: 0, deltaY: deltaY < 0 ? -120 : 120 }); await sleep(100); }
  await sleep(400);
  const after = await rects(page, `(() => { const sec = document.querySelector('[data-testid=subgraph-editor-hidden-section]'); let el = sec; while (el && !(el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement; return { scrollTop: el.scrollTop, max: el.scrollHeight - el.clientHeight }; })()`);
  return after;
}
/** 右面板的矩形（从「开关属性面板」那个按钮往上找到高度 ≥ 500 的那层；P.rightPanelRect 会再走到同尺寸的外层容器，量出来是整窗） */
/** 右面板的裁剪：面板本身（约 309 宽）加左边 150 px 的画布做上下文，从标签栏下缘到底 */
const panelClip = (panel) => ({ x: Math.round(panel.x - 60), y: CANVAS_MIN.y, width: VP[0] - Math.round(panel.x - 60), height: VP[1] - CANVAS_MIN.y });
/** 第 15–17 / 19–20 步：摆好上一步，选中子图、打开「编辑子图组件」，（先滚 scroll 像素），点 re 那一行的眼睛（真实点击），核对子图节点多了 name 那一栏、值对、共 want 样。
 *  截子图节点 + 右面板：① 在点过的那行（现在在「节点上显示」栏）的眼睛上，② 在子图节点上多出来的那一栏 */
async function promoteShot(page, id, step, re, want, name, value, { scroll = 0, scroll2 = 0 } = {}) {
  const s = await openEditor(page, t2tStage(step));
  if (scroll) await scrollPanel(page, scroll);
  if (scroll2) await scrollPanel(page, scroll2);
  const pre = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${SG_ID}').inputs.map((i) => i.name).join()`);
  const src = re.split(/\s+/).join('\\s*');
  const eye = await rects(page, `(() => { const P = window.__shot; const row = [...document.querySelectorAll('[data-testid=subgraph-editor-hidden-section] [data-testid=subgraph-widget-item]')].find((e) => new RegExp(${JSON.stringify(src)}).test(e.innerText)); if (!row) return null; const b = row.querySelector('[data-testid=subgraph-widget-toggle]'); const c = P.center(b); const el = document.elementFromPoint(c.x, c.y); return { ...c, r: P.rect(row), btn: P.rect(b), covered: el !== b && !b.contains(el) }; })()`);
  if (!eye) throw new Error(`第 ${step} 步：隐藏栏里找不到「${re}」`);
  if (eye.covered) throw new Error(`第 ${step} 步：「${re}」那行的眼睛被别的东西盖着`);
  await page.click(eye.x, eye.y); await sleep(900);
  const r = await rects(page, `({ sg: ${N(SG_ID)}, inputs: app.graph._nodes.find((n) => String(n.id) === '${SG_ID}').inputs.map((i) => i.name), value: String(P.widget(${SG_ID}, ${JSON.stringify(name)})), row: ${W(SG_ID, name)}, panel: P.t2tPanelRect() })`);
  const rows = await editorRows(page);
  const moved = rows.shown.find((q) => new RegExp(src).test(q.text));
  console.log(`\n  点「${re}」：inputs ${pre} → ${r.inputs.join()}；值 ${JSON.stringify(r.value)}；那一行现在 ${moved ? `在「节点上显示」栏 y ${Math.round(moved.r.y)}` : '没找到'}`);
  if (r.inputs.length !== want || r.inputs.at(-1) !== name || r.value !== String(value[0]) || !moved) throw new Error(`提升 ${name} 之后不对：` + JSON.stringify({ inputs: r.inputs, wv: r.wv, moved }));
  await page.parkMouse(1500, 990); await page.call('nextFrame');
  return shot(page, cropAround(union(r.sg, { x: r.panel.x, y: r.panel.y, w: r.panel.w, h: 600 }), { pad: 30, minW: 1200, minH: 600 }, VP), id, [
    ...(moved.r.y >= 140 ? [{ kind: 'box', x: moved.r.x - 2, y: moved.r.y - 2, w: moved.r.w + 4, h: moved.r.h + 4, color: C.amber }] : [pin(eye.btn.x + eye.btn.w / 2, eye.btn.y + eye.btn.h / 2, '①', C.amber)]),
    // 开关那栏没有 input / 下拉（是 button[role=switch]），rowPin 找不到控件就框整行
    ...(r.row.ctrl ? rowPin(r.row, '②', C.green) : [{ kind: 'box', x: r.row.row.x - 2, y: r.row.row.y - 2, w: r.row.row.w + 4, h: r.row.row.h + 4, color: C.green }]),
  ]);
}
/** 便签那几步的视图：子图左上角摆在 (300, 150)、scale 0.65，便签落点 (1300, 580) 投影到 (497, 380)，在右侧面板左边；返回落点的屏幕坐标 */
const T2T_NOTE_SCALE = 0.65, T2T_NOTE_ANCHOR = [[997, 457], [300, 150]];
async function noteView(page, wf, { panel = true } = {}) {
  await stage(page, wf, 'L1_subgraph', { panel });
  await page.call('place', T2T_NOTE_SCALE, ...T2T_NOTE_ANCHOR); await page.call('nextFrame');
  await blurWidget(page);
  return page.call('toScreen', ...NOTE_POS);
}
/** 第 24 步：双击便签正文（真实双击），核对 textarea（aria「编辑 text 内容」）出来并聚焦。返回 textarea、便签的矩形 */
async function noteEditing(page) {
  const n = await rects(page, `({ node: ${N(NOTE_ID)}, title: P.titleRect(${NOTE_ID}) })`);
  await page.doubleClick(n.node.x + n.node.w / 2, n.node.y + n.node.h - 12); await sleep(700);
  const s = await rects(page, `({ rect: P.domRect('[data-node-id="${NOTE_ID}"] textarea'), node: ${N(NOTE_ID)}, focused: document.activeElement === document.querySelector('[data-node-id="${NOTE_ID}"] textarea'), titleInput: !!document.querySelector('input[data-testid=node-title-input]') })`);
  if (!s.rect?.w || !s.focused || s.titleInput) throw new Error('双击便签正文之后没进入编辑（或者弹出了改名框）：' + JSON.stringify(s));
  return s;
}
/** 第 22 / 36 / 39 步：在空白处双击、输类名（真实输入），截搜索框：第一条框出。view：'l1'（第 22 步，子图右边的空白）/ 't2t'（新工作流）；blank 是新工作流里双击的点 */
async function searchShot(page, id, wf, typeName, firstRe, { blank = null, view = 'l1', desc = null } = {}) {
  let at;
  if (view === 'l1') at = await noteView(page, wf);
  else at = await t2tView(page, wf, blank);
  const sb = await openSearch(page, at);
  await page.insertText(typeName); await sleep(900);
  const r = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0); return { d: P.rect(d), rows: rows.slice(0, 3).map((e) => ({ t: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e) })) }; })()`);
  console.log(`\n  搜「${typeName}」：${r.rows.map((q) => q.t.slice(0, 50)).join(' | ')}`);
  if (!r.rows.length || !firstRe.test(r.rows[0].t) || (desc && !r.rows[0].t.includes(desc))) throw new Error(`搜「${typeName}」的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.parkMouse(view === 'l1' ? 1500 : 120, 990); await page.call('nextFrame');
  const png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 新工作流 T2T 的视图：图坐标 (200, 100) 摆到 (150, 150)，scale 0.9（三个节点 250–1320 宽放得下）；blank 是要双击的空白点，核对它不在节点上 */
const T2T_NEW_SCALE = 0.9, T2T_NEW_ANCHOR = [[200, 100], [150, 150]];
async function t2tView(page, wf, blank = null) {
  await stage(page, wf, 'T2T', { panel: true });
  await page.call('place', T2T_NEW_SCALE, ...T2T_NEW_ANCHOR); await page.call('nextFrame');
  await blurWidget(page);
  if (blank) {
    const on = await page.evaluate(`!!document.elementFromPoint(${blank[0]}, ${blank[1]})?.closest('[data-node-id], button')`);
    if (on) throw new Error(`(${blank.join(', ')}) 不是空白画布`);
    return { x: blank[0], y: blank[1] };
  }
  return page.call('toScreen', 150, 500);
}
/** 第 34 / 35 步（新工作流还是空的）：空白画布，双击点在左边（搜索框 352–1248 之外，回车前鼠标不动也不会落到哪一行上） */
async function t2tBlankView(page) {
  await stage(page, t2tWorkflow(32), 'T2T', { panel: true });
  await page.call('place', T2T_NEW_SCALE, ...T2T_NEW_ANCHOR); await page.call('nextFrame');
}
/** 学习者点「+」之前顶栏的样子（第 32–33 步）：L1、L1_subgraph 两张（第 1–2 步真实打开 / 另存的）和页面自带的一张空白 Unsaved Workflow——
 *  页面自带的这张在 fresh() 之后叫 Unsaved Workflow (2)（ensureBlankTab 把带节点的默认工作流换成了一张新的），所以先把全关掉再点一个「+」，它就叫 Unsaved Workflow */
async function learnerTabs(page) {
  await hideOverlays(page);
  await page.evaluate(`(async () => { const ws = app.extensionManager.workflow; for (const w of [...ws.workflows]) if (!String(w.path || w.name || '').startsWith('subgraphs/')) await ws.closeWorkflow(w, { warnIfUnsaved: false }); return true; })()`);
  await sleep(600);
  await clickPlusT2T(page);
  await openL1PanelT2T(page);
  await saveAsTab(page, 'L1', 'L1_subgraph');
  await openWorkflowPanel(page);
  await closeSidebarPanel(page);
  await hideOverlays(page);
  // 当前标签页是 L1_subgraph；切到那张空白的，学习者点「+」之前停在哪张不要紧，新标签页总在当前标签页右边
  const tabs = await page.call('tabs');
  console.log(`\n  点「+」之前的标签页：${JSON.stringify(tabs)}`);
  return tabs;
}
/** 点顶栏的「+」（真实点击），鼠标挪开等悬停提示消失；返回按钮矩形 */
async function clickPlusT2T(page) {
  const p = await rects(page, `P.center(${JSON.stringify(PLUS)})`);
  if (!p) throw new Error('顶栏没找到「创建空白工作流」按钮');
  await page.click(p.x, p.y); await sleep(900);
  await page.parkMouse(800, 700); await sleep(400);
  return p;
}
/** 点工具栏的「发布子图」（真实点击），等对话框「保存子工作流到节点库」。返回对话框、输入框（预填子图名且全选）、「确认」的矩形 */
async function clickPublish(page, tb) {
  const pub = tb.buttons.find((b) => b.aria === '发布子图');
  if (!pub || pub.covered) throw new Error('工具栏上没有可点的「发布子图」：' + JSON.stringify(tb.buttons.map((b) => b.aria)));
  await page.click(pub.r.x + pub.r.w / 2, pub.r.y + pub.r.h / 2); await sleep(1000);
  const d = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /保存子工作流到节点库/.test(d.innerText) && d.getBoundingClientRect().width > 0); if (!d) return null; const i = d.querySelector('input'); const ok = [...d.querySelectorAll('button')].find((b) => b.innerText.trim() === '确认'); return { rect: P.rect(d), text: d.innerText.replace(/\\s+/g, ' '), input: P.rect(i), value: i?.value, selected: i ? i.selectionStart === 0 && i.selectionEnd === i.value.length : false, ok: P.rect(ok) }; })()`);
  if (!d || d.value !== SUBGRAPH_NAME || !d.selected || !d.ok?.w) throw new Error('点「发布子图」之后对话框不对：' + JSON.stringify(d));
  return d;
}
/** 第 41 / 42 步：把 分辨率选择器 的输出圆点拖到 Anima T2T 的控件行上（真实拖动，数字框变成输入圆点）。核对连线多一条、那一栏不再是数字框 */
async function dragToWidgetT2T(page, id, step, outKey, nodeId, widgetName) {
  await t2tView(page, t2tWorkflow(step));
  const before = await page.evaluate(`JSON.stringify({ links: app.graph.links.size, value: window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)}) })`);
  const a = await dragToWidget(page, outKey, nodeId, widgetName);
  const r = await rects(page, `({ rs: ${N(T2T_RS)}, sg: ${N(nodeId)}, out: ${S(outKey)}, inn: ${S(a.key)} })`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  console.log(`\n  「${widgetName}」变成输入口：${a.key}（数字框原来是 ${JSON.parse(before).value}）；连线 ${JSON.parse(before).links} → ${await page.evaluate('app.graph.links.size')}`);
  return shot(page, cropAround(union(r.rs, r.sg), { pad: 60, minW: 900, minH: 600 }, VP), id, [dotPin(r.out, '①', await page.call('slotColor', outKey) || C.blue), dotPin(r.inn, '②', await page.call('slotColor', a.key) || C.blue, 'left')]);
}
/** 第 47 / 50 步：点 Anima T2T 上的开关（真实点击），from 是点之前的状态；核对值和 data-state */
async function switchShot(page, id, step, from) {
  await t2tView(page, t2tWorkflow(step));
  const sw = `[data-node-id="${T2T_SG}"] [data-widget-name="value"] button[role=switch]`;
  const b = await rects(page, `({ sw: P.domRect(${JSON.stringify(sw)}), value: window.__shot.widget(${T2T_SG}, 'value'), state: document.querySelector(${JSON.stringify(sw)})?.getAttribute('data-state'), node: ${N(T2T_SG)} })`);
  if (b.value !== from || b.state !== (from ? 'checked' : 'unchecked')) throw new Error(`点之前开关是 ${b.value} / ${b.state}，不是 ${from}`);
  await page.click(b.sw.x + b.sw.w / 2, b.sw.y + b.sw.h / 2); await sleep(600);
  const a = await rects(page, `({ sw: P.domRect(${JSON.stringify(sw)}), value: window.__shot.widget(${T2T_SG}, 'value'), state: document.querySelector(${JSON.stringify(sw)})?.getAttribute('data-state'), node: ${N(T2T_SG)}, track: getComputedStyle(document.querySelector(${JSON.stringify(sw)})).backgroundColor })`);
  if (a.value !== !from || a.state !== (from ? 'unchecked' : 'checked')) throw new Error('点开关之后状态不对：' + JSON.stringify(a));
  const left = await settle(page, 1200, 900);
  if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
  console.log(`\n  开关 ${from} → ${a.value}（${a.state}，轨道 ${a.track}）`);
  return shot(page, cropAround(a.node, { pad: 80, minW: 900, minH: 600 }, VP), id, [{ kind: 'box', x: a.sw.x - 3, y: a.sw.y - 3, w: a.sw.w + 6, h: a.sw.h + 6, color: from ? C.blue : C.green }, pinBeside(a.sw, '①', from ? C.blue : C.green, 'right')]);
}
// ---- 真出图（03-03）：产物 output/Anima/T2T_0000N_.png，每张拍完就删 ----
const t2tProducts = [];
/** 摆好某一步的 T2T，点 Run 栏「运行」，进度出来时截一张（顶栏按钮在转、「1 个活动任务」、Anima T2T 节点）；跑完把产物读进来当 resultId，在 figures-out/<resultId>/ 留 PNG 加 .api.json / .workflow.json；
 *  ref 给了就逐字节比；expect 核 prompt 里的值：布尔值（value）、K采样器 的 steps / cfg、Turbo LoRA 在不在 */
async function t2tRunShot(page, id, step, { resultId = id, minProgress = 0.4, ref = null, expect = null } = {}) {
  await assertQueueEmpty();
  await t2tView(page, t2tWorkflow(step));
  await settle(page, 1200, 900);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  const t0 = Date.now();
  let st = { p: 0, n: null };
  while (Date.now() - t0 < 240000) { st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`)); if (st.p >= minProgress) break; await sleep(120); }
  await assertOneActiveTask(page);
  await hideOverlays(page, 1500);
  await page.call('nextFrame');
  const ui = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), counterText: document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' '), sg: ${N(T2T_SG)}, rs: ${N(T2T_RS)}, save: ${N(T2T_SAVE)}, progressBars: [...document.querySelectorAll('[data-node-id] [class*=progress], [data-node-id] [role=progressbar]')].filter((e) => e.getBoundingClientRect().width > 0).length }`);
  console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${ui.counterText}」，画布上的进度条 ${ui.progressBars} 条，取消按钮 ${!!ui.cancel?.w}`);
  if (!/^1 个活动任务/.test(ui.counterText || '') || ui.progressBars !== 0) throw new Error('运行中的样子不对（要「1 个活动任务」、画布上没有进度条）：' + JSON.stringify(ui));
  const png = await shot(page, { x: CANVAS_MIN.x, y: 0, width: VP[0] - CANVAS_MIN.x, height: Math.min(VP[1], Math.ceil(Math.max(ui.sg.y + ui.sg.h, ui.save.y + ui.save.h) + 60)) }, id, [
    { kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber },
    ...(expect?.bool ? [{ kind: 'box', x: ui.sg.x - 3, y: ui.sg.y - 3, w: ui.sg.w + 6, h: ui.sg.h + 6, color: C.green }] : []),
  ]);
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${((Date.now() - t0) / 1000).toFixed(0)} s）`);
  if (!/^T2T_\d+_\.png$/.test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/T2T_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  }
  const out = readFileSync(local);
  const texts = pngTexts(out);
  await removeProduct(local);
  t2tProducts.push(`${file.subfolder}/${file.filename}`);
  if (expect) {
    const api = JSON.parse(texts.prompt);
    const ks = api[`${T2T_SG}:31`]?.inputs, lora = api[`${T2T_SG}:35`], bool = api[`${T2T_SG}:43`]?.inputs?.value;
    const bad = [];
    if (!ks) bad.push(`prompt 里没有 K采样器 ${T2T_SG}:31`);
    if (expect.bool != null && bool !== expect.bool) bad.push(`布尔值 是 ${JSON.stringify(bool)}，不是 ${expect.bool}`);
    // steps / cfg 走 切换（内层 41 / 42）：按 布尔值（内层 43）选 on_true / on_false，再顺着线取 整数 / 浮点数 的值（整数 37 = 30、38 = 8，浮点数 39 = 4、40 = 1）
    const pick = (sw) => { const node = api[`${T2T_SG}:${sw}`]; const on = bool ? node?.inputs?.on_true : node?.inputs?.on_false; return on ? api[String(on[0])]?.inputs?.value : undefined; };
    const steps = pick(41), cfg = pick(42);
    if (expect.steps != null && Number(steps) !== expect.steps) bad.push(`steps 解出来是 ${JSON.stringify(steps)}，不是 ${expect.steps}`);
    if (expect.cfg != null && Number(cfg) !== expect.cfg) bad.push(`cfg 解出来是 ${JSON.stringify(cfg)}，不是 ${expect.cfg}`);
    if (expect.lora === true && !lora) bad.push('Turbo LoRA加载器 不在 prompt 里');
    if (expect.lora === false && lora) bad.push('Turbo LoRA加载器 不该在 prompt 里');
    if (bad.length) throw new Error(`${id} 的 prompt 不对：${bad.join('；')}`);
    console.log(`\n  prompt 核过：K采样器 ${T2T_SG}:31 的 steps ← ${JSON.stringify(ks?.steps)} = ${steps}、cfg ← ${JSON.stringify(ks?.cfg)} = ${cfg}，布尔值 ${bool}，Turbo LoRA ${lora ? '在' : '不在'}`);
  }
  if (resultId) {
    mkdirSync(join(ROOT, 'figures-out', resultId), { recursive: true });
    writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}_00001_.png`), out);
    if (texts.prompt) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.api.json`), texts.prompt);
    if (texts.workflow) writeFileSync(join(ROOT, 'figures-out', resultId, `${resultId}.workflow.json`), texts.workflow);
    console.log(`\n  产物已存 figures-out/${resultId}/（PNG ${pngSize(out).width}×${pngSize(out).height}，嵌 ${Object.keys(texts).join(' / ')}）`);
  }
  return { png, extra: resultId && resultId !== id ? { [resultId]: out } : {}, compare, file: `${file.subfolder}/${file.filename}` };
}


// ---------- 03-04 步骤图的辅助函数（上面的 l4-* 条目引用；各步的工作流状态在 l4-stage.mjs） ----------
/** 走真实路径的几张（侧栏「工作流」点 T2T、右键「另存为」L4、进子图、拖画布、拖灰点、改名、面包屑）：学习者 03-03 存下的 T2T.json 放进服务端 workflows/，
 *  拍完连另存出来的 L4.json 一起删。T2T 是票 23 冷跑第 3 轮存下的那份（figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json，sha256 d35d4b59…，不入库） */
const L4_SERVER_FILES = ['T2T.json', 'L4.json'];
const T2T_BASELINE = join(ROOT, 'figures-out', 'coldrun', 'l3bxx', 'baseline', 'T2T-built-r3b.json');
const T2T_BASELINE_SHA = 'd35d4b593526e227278464b10dba5540f2d49991fa821877bb6ee27c3e29b0fa';
async function installL4() {
  const before = await listWorkflows();
  const clash = [...L4_SERVER_FILES, 'L1.json', 'L1_subgraph.json', 'L2.json', 'L2_label.json', 'L3.json', 'L3_lora.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  const sha = sha256Sync(T2T_BASELINE);
  if (sha !== T2T_BASELINE_SHA) throw new Error(`${T2T_BASELINE.replace(ROOT + '/', '')} 的 sha256 是 ${sha}，不是 d35d4b59…`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  copyFileSync(T2T_BASELINE, join(USER_DIR, 'workflows', 'T2T.json'));
}
async function removeL4() {
  for (const f of L4_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
/** 进子图后的量测（第 4 步起）：缩放 / 偏移、括号每个槽的名字和屏幕位置、灰点、六个来源圆点（含内层节点矩形）、左右面板、到输出节点的内层线 */
const L4_INSIDE = `JSON.stringify((() => { const P = window.__shot; const ws = app.extensionManager.workflow; const sg = ws.activeSubgraph; const on = sg.outputNode; const ds = app.canvas.ds; const r = app.canvas.canvas.getBoundingClientRect(); const toS = (p) => ({ x: r.left + (p[0] + ds.offset[0]) * ds.scale, y: r.top + (p[1] + ds.offset[1]) * ds.scale }); const p = (s) => s._pos || s.pos; return { isSub: ws.isSubgraphActive, name: sg?.name, scale: ds.scale, offset: [...ds.offset], outPos: [...p(on)], slots: on.slots.map((s) => ({ name: s.name, label: s.label ?? null, _pos: [...p(s)], screen: toS(p(s)) })), empty: on.emptySlot ? { _pos: [...p(on.emptySlot)], screen: toS(p(on.emptySlot)) } : null, outputs: sg.outputs.map((o) => ({ name: o.name, label: o.label ?? null, linkIds: [...o.linkIds] })), innerLinks: sg.links.size, toOut: [...sg.links.values()].filter((l) => String(l.target_id) === '-20').map((l) => l.id + ':' + l.origin_id + '>' + l.target_slot), sideBar: P.domRect('.comfy-vue-side-bar-container'), leftPanel: P.domRect('[data-testid=workflows-sidebar]'), right: P.t2tPanelRect(), dots: { ks: P.slotRect(31, '31-out-0'), sw: P.slotRect(36, '36-out-0'), pos: P.slotRect(20, '20-out-0'), neg: P.slotRect(21, '21-out-0'), vae: P.slotRect(12, '12-out-0'), dec: P.slotRect(32, '32-out-0') }, nodes: { ks: P.nodeRect(31), sw: P.nodeRect(36), pos: P.nodeRect(20), neg: P.nodeRect(21), vae: P.nodeRect(12), dec: P.nodeRect(32) }, crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]'), sel: P.selectedIds(), ov: P.overlays().map((o) => o.text.slice(0, 30)) }; })())`;
const l4Inside = async (page) => JSON.parse(await page.evaluate(L4_INSIDE));
/** 括号那一条（圆点 + 右边的名字）在屏幕上的矩形：弧线在圆点左边 14，名字最长约 130 图坐标 */
const bracketRect = (s) => ({ x: s.slots[0].screen.x - 14, y: s.slots[0].screen.y - 14, w: 14 + 10 + 105 * s.scale, h: (s.empty ? s.empty.screen.y : s.slots.at(-1).screen.y) - s.slots[0].screen.y + 28 });
/** 03-04 的近景裁剪：同 cropAround，但左缘不进左侧图标栏（x ≥ 56），右侧面板开着时也不进面板 */
function l4Crop(rect, { pad = 120, minW = 900, minH = 600 } = {}, [vw, vh]) {
  const c = cropAround(rect, { pad, minW, minH }, [vw, vh]);
  if (c.x < CANVAS_MIN.x) { c.width -= CANVAS_MIN.x - c.x; c.x = CANVAS_MIN.x; }
  return c;
}
/** 子图里的近景裁剪：并集外扩 pad，右边不超过右侧面板（面板开着时），不小于 minW × minH */
function insideClip(s, rect, { pad = 60, minW = 900, minH = 500, vw = VP } = {}) {
  const c = l4Crop(rect, { pad, minW, minH }, vw);
  const limit = s.right && s.right.w < 500 ? s.right.x - 8 : vw[0];
  if (c.x + c.width > limit) { c.x = Math.max(56, limit - c.width); c.width = Math.min(c.width, limit - c.x); }
  return c;
}
const L4_DOT_KEY = { 31: 'ks', 36: 'sw', 20: 'pos', 21: 'neg', 12: 'vae', 32: 'dec' };
/** 第 1 步：点侧栏「工作流」，再点列表里的 T2T（3 个节点），面板留着不收，右侧面板也开着（第 4 步要说括号在它后面） */
async function openT2TPanelL4(page) {
  await hideOverlays(page);
  await page.call('rightPanel', true);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'T2T', 3);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow('T2T'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, sg: ${N(L4_SG_ID)}, rs: ${N(L4_RS_ID)}, save: ${N(L4_SAVE_ID)}, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, outs: app.graph._nodes.find((n) => String(n.id) === '${L4_SG_ID}').outputs.map((o) => o.name), dots: app.graph._nodes.find((n) => String(n.id) === '${L4_SG_ID}').outputs.map((o, i) => P.slotRect(${L4_SG_ID}, '${L4_SG_ID}-out-' + i)) }; })()`);
  if (!/T2T\.json$/.test(r.active || '') || r.nodes !== 3 || !r.row || !r.panel?.w || r.outs.join() !== 'IMAGE' || !r.dots[0]) throw new Error(`点列表里的 T2T 后画布不是上一课存的三个节点 / 一个输出：${JSON.stringify(r)}`);
  return r;
}
/** 第 2 步：在 T2T 的标签页上点右键「另存为」、输 L4 回车（真实的另存为，写 workflows/L4.json，after 钩子删）；面板被关掉就再打开 */
async function l4SavedAsL4(page) {
  await openT2TPanelL4(page);
  await saveAsTab(page, 'T2T', 'L4');
  if (!(await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`))) await openWorkflowPanel(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `({ tabs: P.tabs(), t2t: P.tabRect('T2T'), l4: P.tabRect('L4'), rowT2T: P.workflowRow('T2T'), rowL4: P.workflowRow('L4'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, sg: ${N(L4_SG_ID)}, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
  if (!/L4\.json$/.test(r.active || '') || r.nodes !== 3 || !r.t2t || !r.l4 || !r.rowT2T || !r.rowL4 || !r.panel?.w || r.ov.length) throw new Error('另存为 L4 之后的状态不对：' + JSON.stringify(r));
  const wf = await listWorkflows();
  if (!wf.includes('L4.json') || !wf.includes('T2T.json')) throw new Error('另存为后服务端 workflows/ 里没有 T2T.json / L4.json：' + JSON.stringify(wf));
  return r;
}
/** 第 4 步：点 Anima T2T 底部的「进入子图」（真实点击），核 isSubgraphActive；返回进子图后的量测（56% 的适应视图） */
async function enterSubgraphL4(page) {
  const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${L4_SG_ID}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
  if (!b) throw new Error(`子图节点 ${L4_SG_ID} 底部没有「进入子图」`);
  await page.click(b.x, b.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) { if (Date.now() - t0 > 10000) throw new Error('点「进入子图」10 秒后还在外层'); await sleep(200); }
  await sleep(1500);
  await hideOverlays(page);
  await page.parkMouse(2600, 1050);
  await sleep(300);
  const s = await l4Inside(page);
  if (!s.isSub || !s.empty || s.outputs.length !== 1) throw new Error('进子图之后的量测不对：' + JSON.stringify(s));
  return s;
}
/** 第 5 步：点「工作流」面板右上角的 ×（真实点击），核列表没了 */
async function closeSidebarPanelL4(page) {
  await closeSidebarPanel(page);
  await page.parkMouse(1500, 950);
  await sleep(400);
  await hideOverlays(page);
  const s = await l4Inside(page);
  if (s.leftPanel) throw new Error('点 × 之后「工作流」面板还在');
  return s;
}
/** 第 6 步：在画布下方的空白处按住左键往左拖 dx（真实拖动；默认 300：括号露在右侧面板左边、右边还放得下编号，加载VAE 的 VAE 圆点还在图标栏右边（x 71），灰点改名时小框的 OK 也不出窗口；
 *  24 量的能拖的窗口是 211–312 px）。核 ds.offset 挪对了、没拖成框选 */
const L4_DRAG = 300;
async function dragCanvasLeftL4(page, dx = L4_DRAG) {
  const from = { x: 1250, y: 880 };
  const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${from.x}, ${from.y}); return el ? el.tagName + ' w=' + Math.round(el.getBoundingClientRect().width) : 'none'; })()`);
  if (!/^CANVAS w=1\d{3}/.test(hit)) throw new Error(`(${from.x}, ${from.y}) 不是主画布：${hit}`);
  const before = await l4Inside(page);
  await page.drag(from, { x: from.x - dx, y: from.y }, { steps: 12 }); await sleep(700);
  await page.parkMouse(1500, 950);
  const after = await l4Inside(page);
  const moved = after.offset[0] - before.offset[0];
  if (Math.abs(moved * after.scale + dx) > 8 || after.sel.length) throw new Error(`拖画布之后 offset 只挪了 ${moved.toFixed(1)}（应挪 ${(-dx / after.scale).toFixed(1)}），或者拖成了框选：${JSON.stringify({ before: before.offset, after: after.offset, sel: after.sel })}`);
  if (after.slots[0].screen.x + 10 + 110 * after.scale > after.right.x) throw new Error(`拖完括号还在右侧面板后面：括号 x ${after.slots[0].screen.x.toFixed(0)}，面板 ${after.right.x}`);
  if (after.dots.vae.x < 56) throw new Error(`拖完 加载VAE 的 VAE 圆点进了图标栏：x ${after.dots.vae.x}`);
  if (after.sideBar && after.sideBar.w > 60) throw new Error(`拖完左侧还剩一条 ${after.sideBar.w.toFixed(0)} px 宽的侧栏容器（面板被拖宽了？）：${JSON.stringify(after.sideBar)}`);
  console.log(`\n  拖画布 ${dx} px：括号圆点 x ${after.slots[0].screen.x.toFixed(0)}（面板 ${after.right.x.toFixed(0)}），加载VAE 的 VAE 圆点 x ${after.dots.vae.x.toFixed(0)}，缩放 ${after.scale.toFixed(3)}`);
  return after;
}
/** 第 1–6 步真实做一遍。stop：做到第几步就停（1 打开 T2T、2 另存、4 进子图、5 收面板、6 拖画布）；返回每一步的量测 */
async function l4Steps1to6(page, stop = 6) {
  const open = await openT2TPanelL4(page);
  if (stop === 1) return { open };
  const saved = await l4SavedAsL4(page);
  if (stop <= 3) return { open, saved };
  const s4 = await enterSubgraphL4(page);
  if (stop === 4) return { open, saved, s4 };
  const s5 = await closeSidebarPanelL4(page);
  if (stop === 5) return { open, saved, s4, s5 };
  const s6 = await dragCanvasLeftL4(page);
  return { open, saved, s4, s5, s6 };
}
/** 第 7–11 步：把 OUTPUTS[k] 的来源圆点拖到括号最下面的灰点上松手（真实拖动），核 outputs 多一项、那条内层线到 -20、没有弹层 */
async function dragToEmptyL4(page, k) {
  const o = OUTPUTS[k];
  const before = await l4Inside(page);
  if (before.outputs.length !== k + 1 || !before.empty) throw new Error(`拖第 ${k + 1} 个口之前括号里应有 ${k + 1} 行和一个灰点：${JSON.stringify(before.outputs)}`);
  const dot = before.dots[L4_DOT_KEY[o.from]];
  if (!dot) throw new Error(`子图里找不到内层节点 ${o.from} 的输出圆点`);
  const to = before.empty.screen;
  const on = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(to.x)}, ${Math.round(to.y)}); return el ? el.tagName : 'none'; })()`);
  if (on !== 'CANVAS') throw new Error(`灰点上 (${to.x.toFixed(0)}, ${to.y.toFixed(0)}) 不是画布而是 ${on}`);
  await page.drag({ x: dot.x + dot.w / 2, y: dot.y + dot.h / 2 }, { x: to.x, y: to.y }, { steps: 24, hold: 700 });
  await sleep(900);
  const after = await l4Inside(page);
  if (after.outputs.length !== k + 2 || after.outputs.at(-1).name !== o.name || after.outputs.at(-1).linkIds[0] !== o.linkId || after.innerLinks !== before.innerLinks + 1 || after.ov.length) {
    // 落空弹了搜索框：按一下 Esc 收掉再报（多按会退出子图）
    if (after.ov.length) await page.key('Escape');
    throw new Error(`把 ${o.name} 拖到灰点上之后不对（outputs ${JSON.stringify(after.outputs.map((x) => x.name))}，内层线 ${before.innerLinks} → ${after.innerLinks}，弹层 ${JSON.stringify(after.ov)}）`);
  }
  if (!after.toOut.includes(`${o.linkId}:${o.from}>${k + 1}`)) throw new Error(`内层线 ${o.linkId} 没有指到输出节点的第 ${k + 1} 行：${JSON.stringify(after.toOut)}`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  console.log(`\n  ${L4_DOT_KEY[o.from]} → 灰点：括号里 ${after.outputs.map((x) => x.name).join(' / ')}，内层线 ${after.innerLinks}，灰点下移到 y ${after.empty.screen.y.toFixed(0)}`);
  return after;
}
/** 第 7–11 步的近景（第 k 个口刚拖上去、松手之后）：括号那一条 + 来源圆点和来源节点的右端 */
async function outputLinkShot(page, id, k) {
  const o = OUTPUTS[k];
  await l4Steps1to6(page);
  let s;
  for (let i = 0; i <= k; i++) s = await dragToEmptyL4(page, i);
  const key = L4_DOT_KEY[o.from];
  const dot = s.dots[key], node = s.nodes[key];
  const color = await page.call('slotColor', `${o.from}-out-0`) || C.pink;
  const clip = insideClip(s, union(bracketRect(s), { x: dot.x - 6, y: dot.y - 6, w: 12, h: 12 }, { x: node.x + node.w - 200, y: node.y, w: 200, h: node.h }), { pad: 50, minW: 900, minH: 420 });
  return shot(page, clip, id, [dotPin({ x: dot.x, y: dot.y, w: dot.w, h: dot.h }, '①', color), pinBeside({ x: s.slots.at(-1).screen.x, y: s.slots.at(-1).screen.y - 6, w: 10 + 105 * s.scale, h: 12 }, '②', color, 'right')]);
}
/** 第 12 步：鼠标放到括号上滚轮向上滚 notches 格（真实滚轮，一格 ×1.1，六格 56% → 99%）；名字被右侧面板挡住一截时照课文这一步的「不对的话」再往左拖一下画布 */
async function zoomBracketL4(page, notches = 6) {
  let s = await l4Inside(page);
  const over = { x: s.slots[0].screen.x - 20, y: (s.slots[0].screen.y + s.empty.screen.y) / 2 };
  await page.mouse('mouseMoved', over.x, over.y);
  for (let i = 0; i < notches; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(over.x), y: Math.round(over.y), deltaX: 0, deltaY: -120 }); await sleep(150); }
  await sleep(700);
  s = await l4Inside(page);
  const textRight = s.slots[0].screen.x + 10 + 105 * s.scale;
  if (textRight > s.right.x - 10) {
    const need = Math.ceil(textRight - (s.right.x - 10)) + 20;
    console.log(`\n  滚轮之后缩放 ${s.scale.toFixed(3)}，名字被右侧面板挡住 ${Math.round(textRight - s.right.x)} px，照课文「不对的话」往左拖 ${need} px`);
    const from = { x: 700, y: 900 };
    const on = await page.evaluate(`!!document.elementFromPoint(${from.x}, ${from.y})?.closest('[data-node-id]')`);
    if (on) throw new Error(`(${from.x}, ${from.y}) 不是空白画布`);
    await page.drag(from, { x: from.x - need, y: from.y }, { steps: 10 }); await sleep(600);
    s = await l4Inside(page);
  } else console.log(`\n  滚轮之后缩放 ${s.scale.toFixed(3)}`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  return s;
}
/** 第 7–12 步真实做一遍（五个口 + 滚轮放大），返回量测 */
async function l4ZoomedSix(page) {
  await l4Steps1to6(page);
  for (let k = 0; k < OUTPUTS.length; k++) await dragToEmptyL4(page, k);
  return zoomBracketL4(page);
}
/** 改名小框（画布上的 div.graphdialog，不是 [role=dialog]）：矩形、输入框、值、是否全选、OK */
const l4Dialog = (page) => page.evaluate(`JSON.stringify((() => { const P = window.__shot; const d = document.querySelector('.graphdialog'); if (!d || !d.getBoundingClientRect().width) return null; const i = d.querySelector('input'); const ok = [...d.querySelectorAll('button, .button, div')].find((e) => /^OK$/.test((e.innerText || '').trim())); return { rect: P.rect(d), text: d.innerText.replace(/\\s+/g, ' '), input: P.rect(i), value: i?.value, selected: i ? i.selectionStart === 0 && i.selectionEnd === i.value.length : null, ok: ok ? P.rect(ok) : null }; })())`).then(JSON.parse);
/** 第 13–17 步：双击括号右边第 idx 行的名字（名字画在 canvas 上，从槽位的 _pos 换算，字在圆点右边 10 起）→ 小框里原名全选 → Ctrl+A 输名字回车。核 label 变、name 不变、小框没了。
 *  dialogShot：小框开着时先截一张（第 13 步）。返回 { before, dialog, after, png } */
async function renameSlotL4(page, idx, to, { dialogShot = null } = {}) {
  const before = await l4Inside(page);
  const row = before.slots[idx];
  if (!row) throw new Error(`括号里没有第 ${idx + 1} 行`);
  await page.doubleClick(row.screen.x + 24, row.screen.y); await sleep(800);
  const d = await l4Dialog(page);
  if (!d || !/^Slot name/.test(d.text) || d.value !== row.name || !d.selected) { if (d) await page.key('Escape'); throw new Error(`双击「${row.name}」之后小框不对（要标题 Slot name、原名全选）：${JSON.stringify(d)}`); }
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  let png = null;
  if (dialogShot) {
    // 小框浮在右侧面板之上，不被面板裁：裁剪框不管面板，到视口右缘
    const clip = l4Crop(union(bracketRect(before), d.rect), { pad: 40, minW: 900, minH: 420 }, VP);
    png = await shot(page, clip, dialogShot, [{ kind: 'box', x: d.input.x - 3, y: d.input.y - 3, w: d.input.w + 6, h: d.input.h + 6, color: C.amber }]);
  }
  await page.key('a', { ctrl: true }); await sleep(100);
  await page.insertText(to); await sleep(200);
  const d2 = await l4Dialog(page);
  if (!d2 || d2.value !== to) { if (d2) await page.key('Escape'); throw new Error(`小框里输完是「${d2?.value}」，不是 ${to}`); }
  await page.key('Enter'); await sleep(700);
  const after = await l4Inside(page);
  if (after.slots[idx].label !== to || after.slots[idx].name !== row.name) throw new Error(`回车后第 ${idx + 1} 行的 label / name 是 ${after.slots[idx].label} / ${after.slots[idx].name}，应为 ${to} / ${row.name}`);
  if (await l4Dialog(page)) throw new Error('回车之后小框还在');
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  console.log(`\n  改名：${row.name} → 显示名 ${to}（真名还是 ${row.name}）`);
  return { before, dialog: d, after, png };
}
/** 第 18 步：点面包屑上的 L4（真实点击）回到外面，核副本右侧六个口、size[1] 434、面包屑没了 */
async function l4BackOutside(page) {
  await clickBreadcrumbRoot(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  const r = await rects(page, `(() => { const P = window.__shot; const n = app.graph._nodes.find((x) => String(x.id) === '${L4_SG_ID}'); return { isSub: app.extensionManager.workflow.isSubgraphActive, nodes: app.graph._nodes.length, names: n.outputs.map((o) => o.name), labels: n.outputs.map((o) => o.label ?? null), size: [...n.size], sg: ${N(L4_SG_ID)}, rs: ${N(L4_RS_ID)}, save: ${N(L4_SAVE_ID)}, dots: n.outputs.map((o, i) => P.slotRect(${L4_SG_ID}, '${L4_SG_ID}-out-' + i)), crumbs: (() => { const e = document.querySelector('[data-testid=subgraph-breadcrumb-item-root]'); return !!e && e.getBoundingClientRect().width > 0; })(), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, innerLinks: n.subgraph.links.size, defOutputs: n.subgraph.outputs.map((o) => o.name + (o.label ? '(' + o.label + ')' : '')) }; })()`);
  if (r.isSub || r.names.join() !== OUTER_OUTPUTS.join() || r.labels.slice(1, 5).join() !== ['latent', 'model', 'positive', 'negative'].join() || r.labels[0] !== null || r.labels[5] !== null || r.size[1] !== 434 || r.crumbs || r.nodes !== 3 || r.dots.filter(Boolean).length !== 6 || r.innerLinks !== 36) throw new Error('回到外面之后副本不对：' + JSON.stringify(r));
  console.log(`\n  回到外面：副本 ${r.size.join('×')}，右边的口 ${r.names.map((n, i) => r.labels[i] || n).join(' / ')}，视图 ${r.ds.scale.toFixed(3)}`);
  return r;
}
/** 摆好某一步的 L4，按 T2T 存下时的视图（82%，图坐标 (0, 0) 在 (−396.1, −182.3)） */
const T2T_VIEW = { scale: 0.8194681508054829, anchor: [[0, 0], [-396.1288, -182.2877]] };
async function l4T2TView(page, step, { panel = false } = {}) {
  await stage(page, l4Stage(step), 'L4', { panel });
  await page.call('place', T2T_VIEW.scale, ...T2T_VIEW.anchor); await page.call('nextFrame');
  await blurWidget(page);
}
/** 整幅画布（03-04）：把全部节点（含标题栏，窄节点按画出来的 225 算）摆进视口，左上角在 (106, 94)，缩放 = min(maxScale, 放得下)；返回 { all, ...rectExpr 读到的 } 和整幅的裁剪框 */
async function l4Canvas(page, step, rectExpr, { vw = VP_WIDE, maxScale = 0.85, anchor = [106, 94] } = {}) {
  await stage(page, l4Stage(step), 'L4');
  const bb = await page.evaluate(`JSON.stringify((() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return b; })())`).then(JSON.parse);
  const s = Math.min(maxScale, (vw[0] - anchor[0] - 40) / (bb.x1 - bb.x0), (vw[1] - anchor[1] - 50) / (bb.y1 - bb.y0));
  await page.call('place', s, [bb.x0, bb.y0], anchor); await page.call('nextFrame');
  await blurWidget(page);
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return P.rectOf(b); })()`);
  // 整幅的裁剪框：从左侧栏右缘 / 标签栏下缘起，到最右 / 最下面的节点再留 60（高度至少 700），右下角的缩放工具条不入镜
  const clip = { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(vw[0], Math.ceil(all.x + all.w + 60)) - CANVAS_MIN.x, height: Math.min(vw[1], Math.max(Math.ceil(all.y + all.h + 60), CANVAS_MIN.y + 700)) - CANVAS_MIN.y };
  return { all, scale: s, ...(rectExpr ? await rects(page, rectExpr) : {}), clip };
}
/** 整幅画布里要读的矩形：三个老节点、新加的 ids、缩放比例 */
const l4CanvasRects = (ids) => `({ sg: ${N(L4_SG_ID)}, rs: ${N(L4_RS_ID)}, save: ${N(L4_SAVE_ID)}, neu: [${ids.map((i) => N(i)).join(', ')}], zoom: P.textRect(/^\\d+%$/) })`;
/** 外层的近景：摆好第 step 步，把 ids（含标题栏）的中心摆到视口中心偏 shift 处，scale 默认按跨度算（放得下就 1），读矩形、裁剪 */
async function l4Focus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0] } = {}) {
  await stage(page, l4Stage(step), 'L4');
  const s = scale ?? Math.min(1, await spanScale(page, ids, vw));
  await centerOn(page, ids, { scale: s, vw, shift });
  await blurWidget(page);
  const r = await rects(page, rectExpr);
  return { r, clip: l4Crop(union(...flatten(r)), { pad, minW, minH }, vw), scale: s };
}
/** 相关节节 + 落点那一块（新节点按 270 × 110 算）的图坐标包围盒，和把它放进视口的缩放 */
async function l4Around(page, dropPos, around, vw, maxScale = 1) {
  const want = await page.evaluate(`JSON.stringify((() => { const g = app.graph; const ns = ${JSON.stringify(around)}.map((i) => g._nodes.find((n) => String(n.id) === String(i))).filter(Boolean); const x0 = Math.min(${dropPos[0]}, ...ns.map((n) => n.pos[0])), y0 = Math.min(${dropPos[1] - 30}, ...ns.map((n) => n.pos[1] - 30)); const x1 = Math.max(${dropPos[0]} + 270, ...ns.map((n) => n.pos[0] + Math.max(n.size[0], 225))), y1 = Math.max(${dropPos[1]} + 110, ...ns.map((n) => n.pos[1] + n.size[1] + 10)); return [x0, y0, x1, y1]; })())`).then(JSON.parse);
  return { want, scale: Math.min(maxScale, (vw[0] - 56 - 320) / Math.max(600, want[2] - want[0]), (vw[1] - 44 - 200) / Math.max(300, want[3] - want[1])) };
}
/** 第 N 步在 dropPos（图坐标，节点左上角）加一个节点：摆好上一步，把相关的节点和落点摆进视口，在落点右下的空白处单击一下、双击、输类名、回车、挪到位置点一下（addViaSearch）。
 *  核 app.graph._nodes 最后一个的 type 和位置。返回新节点 id（字符串）、控件值和当时的缩放 */
async function addNodeL4(page, step, typeName, dropPos, { around = [], vw = VP, maxScale = 1, shift = [0, 0] } = {}) {
  await stage(page, l4Stage(step - 1), 'L4');
  const { want, scale } = await l4Around(page, dropPos, around, vw, maxScale);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2 + shift[0], 44 + (vw[1] - 44) / 2 + shift[1]]); await page.call('nextFrame');
  await blurWidget(page);
  const at = await page.call('toScreen', dropPos[0] + 60, dropPos[1] + 50);
  if (at.x < 70 || at.y < 60 || at.x > vw[0] - 20 || at.y > vw[1] - 20) throw new Error(`双击点 (${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 出视口了`);
  const on = await page.evaluate(`!!document.elementFromPoint(${Math.round(at.x)}, ${Math.round(at.y)})?.closest('[data-node-id], button, [role=dialog]')`);
  if (on) throw new Error(`(${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 不在空白画布上`);
  // 双击之前先在空白处单击一下（放下一个节点之后紧接着的双击不开搜索框；节点四角有隐形的拖角，comfyui 技能 §6 第 40 / 41 条）
  await page.click(at.x + 6, at.y + 6); await sleep(400);
  const id = await addViaSearch(page, { x: at.x, y: at.y }, typeName, dropPos);
  const fin = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.filter((x) => String(x.id) === '${id}').at(-1); return { id: String(n.id), type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), last: String(app.graph._nodes.at(-1).id), count: app.graph._nodes.length, widgets: (n.widgets || []).map((w) => w.name + '=' + String(w.value).slice(0, 40)), inputs: n.inputs.map((i) => i.name + ':' + i.type + (i.link != null ? '=linked' : '')), outputs: n.outputs.map((o) => o.name + ':' + o.type), showAdvanced: !!n.showAdvanced, links: app.graph.links.size, value: Object.fromEntries((n.widgets || []).map((w) => [w.name, w.value])) }; })())`));
  if (fin.type !== typeName || fin.last !== id || Math.abs(fin.pos[0] - dropPos[0]) > 3 || Math.abs(fin.pos[1] - dropPos[1]) > 3) throw new Error(`加 ${typeName} 之后不对：${JSON.stringify({ fin, dropPos })}`);
  const settleAt = { x: Math.min(vw[0] - 120, Math.max(80, at.x + 160)), y: Math.min(vw[1] - 70, at.y + 240) };
  const left = await settleBlank(page, settleAt.x, settleAt.y);
  if (left.length) throw new Error(`放下 ${typeName} 之后还有弹层：${JSON.stringify(left)}`);
  console.log(`\n  ${typeName}（${id}）放在 ${JSON.stringify(fin.pos)}：${fin.widgets.join(' | ')}；视图 ${scale.toFixed(3)}`);
  return { id, fin, scale, at };
}
/** 截图前的收束（同 settle，但落在空白画布上）：按 (x, y) 和它周围几个候选项找第一个空白点（节点 / 按钮 / 弹层 / 视口外都不算），都不行才报错 */
async function settleBlank(page, x, y, vw = VP) {
  const blank = async (px, py) => px >= 70 && py >= 60 && px <= vw[0] - 20 && py <= vw[1] - 70 && !(await page.evaluate(`!!document.elementFromPoint(${Math.round(px)}, ${Math.round(py)})?.closest('[data-node-id], button, [role=dialog]')`));
  const cands = [[x, y], [x + 80, y], [x - 80, y], [x, y + 60], [x, y - 60], [x + 160, y - 120], [x - 160, y + 120], [vw[0] - 150, vw[1] - 80], [vw[0] / 2, vw[1] - 60], [120, 300], [vw[0] - 120, 120]];
  for (const [px, py] of cands) if (await blank(px, py)) return settle(page, px, py);
  throw new Error(`(${Math.round(x)}, ${Math.round(y)}) 附近找不到空白画布收束`);
}
/** 第 N 步的搜索框：摆好上一步（视图同 addNodeL4），在落点右下的空白处单击、双击、输类名，第一条框出；Escape 收掉 */
async function searchShotL4(page, id, step, typeName, firstRe, dropPos, { around = [], vw = VP, desc = null } = {}) {
  await stage(page, l4Stage(step - 1), 'L4');
  const { want, scale } = await l4Around(page, dropPos, around, vw);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]); await page.call('nextFrame');
  await blurWidget(page);
  const at = await page.call('toScreen', dropPos[0] + 60, dropPos[1] + 50);
  const on = await page.evaluate(`!!document.elementFromPoint(${Math.round(at.x)}, ${Math.round(at.y)})?.closest('[data-node-id], button, [role=dialog]')`);
  if (on) throw new Error(`(${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 不是空白画布`);
  await page.click(at.x + 6, at.y + 6); await sleep(400);
  await openSearch(page, { x: at.x, y: at.y });
  await page.insertText(typeName); await sleep(900);
  const r = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0); return { d: P.rect(d), rows: rows.slice(0, 4).map((e) => ({ t: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e) })) }; })()`);
  console.log(`\n  搜「${typeName}」：${r.rows.map((q) => q.t.slice(0, 50)).join(' | ')}`);
  if (!r.rows.length || !firstRe.test(r.rows[0].t) || (desc && !r.rows[0].t.includes(desc))) throw new Error(`搜「${typeName}」的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.parkMouse(120, 990); await page.call('nextFrame');
  const png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 下拉（button[role=combobox]）真点选 text：点开列表，鼠标停在那一项上先截一张（hoverShot 给了时），再点它。返回选中后的值和那张图 */
async function selectComboL4(page, nodeId, widgetName, text, { hoverShot = null, vw = VP } = {}) {
  const sel = `[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] button[role=combobox]`;
  const b = await rects(page, `({ btn: P.center(${JSON.stringify(sel)}), node: ${N(nodeId)}, value: P.widget(${nodeId}, ${JSON.stringify(widgetName)}) })`);
  if (!b.btn) throw new Error(`节点 ${nodeId} 上没有「${widgetName}」下拉框`);
  await page.click(b.btn.x, b.btn.y);
  const pop = await page.call('waitOverlay', 'listbox|option', 5000);
  if (!pop) throw new Error(`点「${widgetName}」下拉框后没有列表：` + JSON.stringify(await page.call('overlays')));
  await sleep(400);
  const opt = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const el = w ? [...w.querySelectorAll('[role=option]')].find((e) => e.innerText.trim() === ${JSON.stringify(text)}) : null; return el ? { c: P.center(el), r: P.rect(el), list: P.rect(w), items: [...w.querySelectorAll('[role=option]')].map((e) => ({ t: e.innerText.trim(), r: P.rect(e) })) } : null; })()`);
  if (!opt) throw new Error(`下拉里没有「${text}」`);
  await page.mouse('mouseMoved', opt.c.x, opt.c.y); await sleep(400);
  let png = null;
  if (hoverShot) {
    const clip = l4Crop(union(b.node, opt.list), { pad: 60, minW: 900, minH: 500 }, vw);
    png = await shot(page, clip, hoverShot, [{ kind: 'box', x: opt.r.x - 3, y: opt.r.y - 3, w: opt.r.w + 6, h: opt.r.h + 6, color: C.amber }]);
  }
  await page.click(opt.c.x, opt.c.y); await sleep(600);
  // 鼠标挪到标题栏上：列表一关它下面就换成别的控件，带控件的悬停提示（Ultimate SD Upscale 的每个控件都有英文 tooltip）
  await page.mouse('mouseMoved', b.node.x + b.node.w / 2, b.node.y - 15); await sleep(500);
  const value = await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`);
  if (value !== text) throw new Error(`选完之后「${widgetName}」是「${value}」，不是「${text}」`);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('选完之后下拉没关：' + JSON.stringify(left));
  await blurWidget(page);
  console.log(`\n  「${widgetName}」选成 ${value}（列表 ${opt.items.map((i) => i.t).join(' / ')}）`);
  return { value, png };
}
/** 点「显示高级输入」（真实点击）之后新多出来的那一栏带着焦点圈（课文：「多出一栏 分辨率步数 1，带一圈蓝色」），不把焦点拿开就截 */
async function clickAdvancedShot(page, nodeId, widgetName, id, extraIds = [], { vw = VP, pad = 90 } = {}) {
  await l4Focus(page, l4StepOfAdvanced(nodeId), [nodeId, ...extraIds], `({ n: ${N(nodeId)} })`, { vw });
  const a = await clickAdvanced(page, nodeId, widgetName);
  await page.parkMouse(vw[0] - 120, vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(nodeId)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`);
  const png = await shot(page, l4Crop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw), id, []);
  await blurWidget(page);
  return { ...a, png };
}
/** 「显示高级输入」那两张所在步骤的前一步（缩放图像（像素）第 31 步、图像表格 第 83 步） */
const l4StepOfAdvanced = (nodeId) => (String(nodeId) === String(L4_ID.scale) ? 30 : 82);
/** 真实拖动：从 outKey 的输出圆点拖到空着的输入口 inKey 上松手（摆好第 step - 1 步）。核对连线多一条、来源对了；outLinks 给了就核源输出接着几条；extraIds 一起入镜 */
/** 真实拖动（视图已摆好）：从 outKey 的输出圆点拖到空着的输入口 inKey 上松手。核对连线多一条、来源对了；outLinks 给了就核源输出接着几条 */
async function dragLinkAt(page, outKey, inKey, { outLinks = null } = {}) {
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(inKey)} })`);
  if (!d.out || !d.inn) throw new Error(`找不到 ${outKey} 或 ${inKey}`);
  const probe = `(() => { const g = app.graph; const ti = g._nodes.find((n) => String(n.id) === '${t}').inputs[${inKey.split('-')[2]}]; const l = ti.link; return { links: g.links.size, target: l == null ? null : String(g.links.get(l).origin_id), outLinks: (g._nodes.find((n) => String(n.id) === '${o}').outputs[${outKey.split('-')[2]}].links || []).length, popups: window.__shot.overlays().length }; })()`;
  const pre = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (pre.target != null) throw new Error(`${inKey} 上已经有线了（来自 ${pre.target}），这一步是接到空口上`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(700);
  const post = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (post.links !== pre.links + 1 || post.target !== o || post.popups) { if (post.popups) await page.key('Escape'); throw new Error(`拖到 ${inKey} 上松手后不对：连线 ${pre.links}→${post.links}，来源 ${post.target}（应为 ${o}），弹层 ${post.popups}`); }
  if (outLinks != null && post.outLinks !== outLinks) throw new Error(`${outKey} 现在接着 ${post.outLinks} 条线，不是 ${outLinks}`);
  console.log(`\n  ${outKey} → ${inKey}：连线 ${post.links}${outLinks != null ? `，${outKey} 接着 ${post.outLinks} 条` : ''}`);
  return d;
}
/** 摆好第 step - 1 步、把两头（和 extraIds）摆进视口，再 dragLinkAt；截近景：① 在输出圆点外、② 在输入圆点外（两头挨得近时斜着错开） */
async function dragLinkL4(page, id, step, outKey, inKey, { extraIds = [], outLinks = null, vw = VP, pad = 90, pins = true, shift = [0, 40] } = {}) {
  await stage(page, l4Stage(step - 1), 'L4');
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const scale = await spanScale(page, [o, t, ...extraIds], vw);
  await centerOn(page, [o, t, ...extraIds], { scale, vw, shift });
  await blurWidget(page);
  await dragLinkAt(page, outKey, inKey, { outLinks });
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || C.blue;
  const ps = !pins ? [] : r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return { png: await shot(page, l4Crop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw), id, ps), r, color };
}
/** 文本框 / 数字框真填（点一下、Ctrl+A、输入、回车），框住那一栏截近景。expect 给了就核控件值（浮点数 只认一位小数这类） */
async function typeWidgetShot(page, id, step, nodeId, widgetName, text, { extraIds = [], vw = VP, pad = 100, pinText = '①', color = C.green, expect = null, minW = 900, minH = 500 } = {}) {
  await l4Focus(page, step, [nodeId, ...extraIds], `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`, { vw, pad, minW, minH });
  await typeWidget(page, nodeId, widgetName, text, { expect });
  const left = await settleBlank(page, vw[0] - 150, vw[1] - 80);
  if (left.length) throw new Error(`填完「${widgetName}」后还有弹层：${JSON.stringify(left)}`);
  const r = await rects(page, `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`);
  console.log(`\n  「${widgetName}」填成 ${JSON.stringify(await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`))}`);
  return shot(page, l4Crop(union(...flatten(r)), { pad, minW, minH }, vw), id, [...rowPin(r.w, pinText, color)]);
}
/** 第 77–79 步：摆好第 step - 1 步，三个 浮点数 和 创建列表 摆进视口，把 from 的输出圆点拖到 创建列表 第 slot 个口上（真实拖动），核口数变成 wantSlots（接满才多一个）；
 *  近景：① 在来源 浮点数 右边的圆点、② 在接上的那个口、③ 在下面空着的口（有就标） */
async function listLinkShotL4(page, id, step, from, slot, wantSlots) {
  await l4Focus(page, step - 1, [L4_ID.list, L4_ID.f03, L4_ID.f04, L4_ID.f05], `({ n: ${N(L4_ID.list)}, f3: ${N(L4_ID.f03)}, f4: ${N(L4_ID.f04)}, f5: ${N(L4_ID.f05)}, in: [${[0, 1, 2, 3].map((k) => S(`${L4_ID.list}-in-${k}`)).join(', ')}], out: ${S(`${L4_ID.list}-out-0`)} })`, { pad: 80, minW: 1000 });
  await dragLinkAt(page, `${from}-out-0`, `${L4_ID.list}-in-${slot}`);
  const slots = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L4_ID.list}').inputs.length`);
  if (slots !== wantSlots) throw new Error(`接上第 ${slot + 1} 个口之后 创建列表 有 ${slots} 个口，不是 ${wantSlots}`);
  await page.parkMouse(VP[0] - 150, VP[1] - 80); await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(L4_ID.list)}, f3: ${N(L4_ID.f03)}, f4: ${N(L4_ID.f04)}, f5: ${N(L4_ID.f05)}, in: [${[0, 1, 2, 3].map((k) => S(`${L4_ID.list}-in-${k}`)).join(', ')}], out: ${S(`${L4_ID.list}-out-0`)} })`);
  const fr = { f03: r.f3, f04: r.f4, f05: r.f5 }[Object.keys(L4_ID).find((k) => L4_ID[k] === from)];
  const col = (await page.call('slotColor', `${from}-out-0`)) || C.blue;
  const pins = [dotPin({ x: fr.x + fr.w - 6, y: fr.y + fr.h / 2 - 3, w: 6, h: 6 }, '①', col), dotPin(r.in[slot], '②', col, 'left')];
  if (r.in[slot + 1]) pins.push(pinNear(r.in[slot + 1], 14, '③', C.amber, 'left'));
  console.log(`\n  浮点数 ${from} → 创建列表 第 ${slot + 1} 个口：现在 ${slots} 个口`);
  return shot(page, l4Crop(union(r.n, r.f3, r.f4, r.f5), { pad: 80, minW: 1000, minH: 500 }, VP), id, pins);
}

/** 第 49 / 66 步：点种子框右边的按钮 → 小面板里点「固定值」→ Esc；再填 种子 / 步数 / cfg / 降噪（真填）。核 control_after_generate 是 fixed、四栏的值 */
async function ksamplerParamsL4(page, nodeId) {
  await selectSeedMode(page, nodeId, '固定值');
  for (const [name, v] of [['seed', '42'], ['steps', '30'], ['cfg', '4'], ['denoise', '0.4']]) await typeWidget(page, nodeId, name, v);
  const st = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.find((x) => String(x.id) === '${nodeId}'); return { mode: n.widgets.find((w) => w.name === 'control_after_generate')?.value, values: n.widgets.map((w) => w.name + '=' + String(w.value)), ov: window.__shot.overlays().length }; })())`));
  if (st.mode !== 'fixed') throw new Error(`种子框右边的按钮还是「${st.mode}」，不是固定值：${JSON.stringify(st)}`);
  console.log(`\n  K采样器 ${nodeId}：${st.values.join(' ')}`);
  return st;
}
/** 拔线（真实拖动：按着接着线的输入圆点拖到空白处松手 → 搜索框 → Esc → 数字框回来）。摆好第 step - 1 步；expect 是数字框回来后显示的值 */
async function unplugL4(page, id, step, nodeId, inputSlot, widgetName, { expect, vw = VP } = {}) {
  await l4Focus(page, step - 1, [nodeId], `({ n: ${N(nodeId)}, dot: ${S(`${nodeId}-in-${inputSlot}`)} })`, { vw, shift: [-500, 0] });
  const n = await rects(page, `({ n: ${N(nodeId)}, dot: ${S(`${nodeId}-in-${inputSlot}`)} })`);
  if (!n.dot) throw new Error(`节点 ${nodeId} 上没有第 ${inputSlot} 个输入圆点（这一步它应该接着列表）`);
  const linksBefore = await page.evaluate(`app.graph.links.size`);
  // 松手点：节点右下方远处的空白（按图坐标挑，核过不在节点上、不出视口）
  let blank = null;
  for (const g of [[2250, 1250], [1700, 1150], [2650, 2150], [2300, 2100], [2600, 1000], [1900, 1100], [2300, 1250], [2600, 1900]]) {
    const p = await page.call('toScreen', g[0], g[1]);
    const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(p.x)}, ${Math.round(p.y)}); return el ? el.tagName + (el.closest('[data-node-id]') ? ' node:' + el.closest('[data-node-id]').getAttribute('data-node-id') : '') + (el.closest('button, [role=dialog]') ? ' control' : '') : 'none'; })()`);
    console.log(`\n  候选松手点 (${g.join(', ')}) → 屏幕 (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) ${hit}`);
    if (/^CANVAS$/.test(hit) && p.x > 60 && p.x < vw[0] - 20 && p.y > 60 && p.y < vw[1] - 70) { blank = p; break; }
  }
  if (!blank) throw new Error(`节点 ${nodeId} 附近找不到能松手的空白处`);
  const u = await unplugDrag(page, nodeId, inputSlot, blank);
  await page.parkMouse(u.search.x + 40, u.search.y + u.search.h - 30);
  await page.call('nextFrame');
  await escapeSearch(page, { linksBefore, nodeId, inputSlot });
  await page.parkMouse(800, 700);
  const r = await rects(page, `({ n: ${N(nodeId)}, row: ${W(nodeId, widgetName)}, value: document.querySelector('[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] input')?.value })`);
  console.log(`\n  拔掉之后「${widgetName}」的数字框显示 ${JSON.stringify(r.value)}`);
  if (r.value !== expect) throw new Error(`拔掉之后「${widgetName}」的数字框显示 ${JSON.stringify(r.value)}，不是 ${expect}`);
  return shot(page, l4Crop(r.n, { pad: 100, minW: 900, minH: 600 }, vw), id, [...rowPin(r.row, '①', C.green)]);
}
/** 点一下节点的标题栏选中它，按 Delete（真按键），核节点没了、和它相连的线没了 */
async function deleteNodeL4(page, id, step, nodeId, { around = [], vw = VP, pad = 90, pins = null, extra = '' } = {}) {
  const present = [nodeId, ...around].filter((i) => l4Stage(step - 1).nodes.some((n) => n.id === i));
  await l4Focus(page, step - 1, present, `({ ${present.map((i) => `n${i}: ${N(i)}`).join(', ')} })`, { vw });
  const linksBefore = await page.evaluate(`app.graph.links.size`);
  await clickTitle(page, nodeId);
  await page.key('Delete'); await sleep(800);
  const st = JSON.parse(await page.evaluate(`JSON.stringify({ has: app.graph._nodes.some((n) => String(n.id) === '${nodeId}'), links: app.graph.links.size, count: app.graph._nodes.length, ov: window.__shot.overlays().length })`));
  if (st.has || st.ov) throw new Error(`按 Delete 之后节点 ${nodeId} 还在 / 有弹层：${JSON.stringify(st)}`);
  console.log(`\n  删掉节点 ${nodeId}：连线 ${linksBefore} → ${st.links}，节点 ${st.count} 个`);
  const left = await settleBlank(page, vw[0] - 150, vw[1] - 80);
  if (left.length) throw new Error('删完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ ${around.map((i) => `n${i}: ${N(i)}`).join(', ')}${extra ? ', ' + extra : ''} })`);
  return shot(page, l4Crop(union(...Object.values(r).filter((v) => v && v.w < 700)), { pad, minW: 900, minH: 500 }, vw), id, pins ? pins(r) : []);
}
// ---- 真出图（03-04）：产物 output/Anima/L4_*.png，每张拍完就删 ----
const l4Products = [];
/** 这一批真出图写出来的产物，整批跑完再删 */
const l4Deferred = [];
const L4_FRONT_DIR = join(ROOT, 'figures-out', 'l4-front');
/** 摆好某一步的 L4，点 Run 栏「运行」，等到 progressNode 在跑（进度 ≥ minProgress）时截一张（progressId）；跑完核产物、逐字节比参照，产物另存 figures-out/l4-front/<tag>/（PNG 加嵌的 api / workflow JSON，
 *  不入库、不进 MAP，只给票 26 对照）。free 为真时出图前 POST /free 清缓存（路线 A：底图重出，Anima T2T 上有进度条）；为假时底图走缓存（路线 B / C / 扫描：进度条在外面的 K采样器 上）。
 *  keepQueue 为真时留着任务队列浮层（扫描那张要看「全部: N% 当前节点: K采样器 M%」）。expect(api) 核 prompt，返回不对的几条；after(entry, outs) 在产物删掉之前再截一张 */
async function l4RunShot(page, id, step, { progressNode, minProgress = 0.4, progressId = id, extraIds = [], free = false, keepQueue = false, tag = null, expect = null, after = null, vw = VP, shift = [0, 30] } = {}) {
  // L4_FREE=1：单独重拍某一张时清缓存（上一张已经把这条路线跑过、全部命中缓存的话没有进度条）
  await assertQueueEmpty({ free: free || process.env.L4_FREE === '1' });
  await stage(page, l4Stage(step), 'L4');
  // 跑之前核 分辨率选择器 的 宽高比（票 25：探测时双击落在它标题栏上把它改成了 3:2）
  const ratio = await page.evaluate(`String(window.__shot.widget(${L4_RS_ID}, 'aspect_ratio'))`);
  if (ratio !== '1:1 (Square)') throw new Error(`分辨率选择器 的宽高比是「${ratio}」，不是 1:1 (Square)`);
  const ids = [...new Set([L4_SG_ID, Number(String(progressNode).split(':')[0]), ...extraIds])];
  // 1600 宽的视口：Run 栏在右上角，整幅裁剪从顶栏起到最下面的节点；缩放不过 0.7，节点连 Run 栏一起放得下
  const scale = Math.min(0.7, await spanScale(page, ids, vw));
  await centerOn(page, ids, { scale, vw, shift });
  await blurWidget(page);
  await settle(page, vw[0] - 150, vw[1] - 80);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  const t0 = Date.now();
  let st = { p: 0, n: null };
  while (Date.now() - t0 < 300000) { st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`)); if (st.p >= minProgress && st.n === String(progressNode)) break; await sleep(120); }
  if (st.n !== String(progressNode)) throw new Error(`没等到节点 ${progressNode} 的进度条（最后是 ${JSON.stringify(st)}）`);
  await assertOneActiveTask(page);
  if (!keepQueue) await hideOverlays(page, 1500);
  else { await page.evaluate(`(() => { for (const el of window.__shotHidden || []) if (!el.classList?.contains('litegraph-minimap')) el.style.removeProperty('display'); window.__shotHidden = (window.__shotHidden || []).filter((el) => el.classList?.contains('litegraph-minimap')); document.querySelectorAll('.p-toast').forEach((e) => e.remove()); return true; })()`); await page.call('rightPanel', false); await sleep(900); }
  await page.call('nextFrame');
  const ui = await rects(page, `(() => { const P = window.__shot; const q = document.querySelector('button[data-testid=queue-overlay-toggle]'); const all = P.textRect(/^全部\\s*[：:]\\s*\\d+%$/), cur = P.textRect(/^K采样器\\s*[：:]\\s*\\d+%$/); return { run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), counterText: q?.innerText.replace(/\\s+/g, ' '), nodes: [${ids.join(', ')}].map((i) => P.nodeRect(i)), frames: [${ids.join(', ')}].map((i) => { const el = document.querySelector('[data-node-id="' + i + '"]'); if (!el) return null; const cs = getComputedStyle(el); return { id: String(i), cls: String(el.className).slice(0, 160), border: cs.borderColor, shadow: cs.boxShadow.slice(0, 120) }; }), bars: [...document.querySelectorAll('[data-node-id] [class*=progress], [data-node-id] [role=progressbar]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.closest('[data-node-id]')?.getAttribute('data-node-id')), queue: ${keepQueue ? `{ all: all && { ...all }, cur: cur && { ...cur } }` : 'null'}, p: window.__shotProgress, n: window.__shotProgressNode, cancelOpacity: getComputedStyle(document.querySelector('button[aria-label="取消当前任务"]')).opacity }; })()`);
  console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${ui.counterText}」，取消按钮 opacity ${ui.cancelOpacity}；节点框 ${ui.frames.map((f) => f && `${f.id}:${f.cls.slice(0, 50)}`).join(' | ')}；DOM 进度条 ${JSON.stringify(ui.bars)}${ui.queue ? `；队列浮层「${ui.queue.all?.text}」「${ui.queue.cur?.text}」` : ''}`);
  if (!/^1 个活动任务/.test(ui.counterText || '') || ui.cancelOpacity !== '1') throw new Error('运行中的样子不对（要「1 个活动任务」、× 是红的）：' + JSON.stringify({ counterText: ui.counterText, cancelOpacity: ui.cancelOpacity }));
  const wantFrame = String(progressNode).split(':')[0];
  const frameNode = ui.nodes[ids.map(String).indexOf(wantFrame)];
  if (!frameNode) throw new Error(`画布上没有节点 ${wantFrame}`);
  const clip = { x: CANVAS_MIN.x, y: 0, width: vw[0] - CANVAS_MIN.x, height: Math.min(vw[1], Math.ceil(Math.max(...ui.nodes.filter(Boolean).map((n) => n.y + n.h)) + 50)) };
  const png = await shot(page, clip, progressId, [
    { kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber },
    // 任务队列面板里「全部：N%」「K采样器 ：M%」两行挨着，框一个
    ...(keepQueue && ui.queue.all && ui.queue.cur ? [{ kind: 'box', x: Math.min(ui.queue.all.x, ui.queue.cur.x) - 8, y: ui.queue.all.y - 4, w: Math.max(ui.queue.all.x + ui.queue.all.w, ui.queue.cur.x + ui.queue.cur.w) - Math.min(ui.queue.all.x, ui.queue.cur.x) + 16, h: ui.queue.cur.y + ui.queue.cur.h - ui.queue.all.y + 8, color: C.green }] : []),
    { kind: 'box', x: frameNode.x - 3, y: frameNode.y - 3, w: frameNode.w + 6, h: frameNode.h + 6, color: C.green },
  ]);
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const outs = outputFiles(entry);
  console.log(`\n  出图：${outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${((Date.now() - t0) / 1000).toFixed(0)} s）`);
  const texts = {};
  const extra = {};
  let api = null;
  for (const f of outs) {
    if (f.subfolder.replace(/\\/g, '/') !== 'Anima' || !/^(L4_[A-Za-z_]+|T2T)_\d+_\.png$/.test(f.filename)) throw new Error(`产物不在 output/Anima/L4_*.png：${f.subfolder}/${f.filename}`);
    const local = join(OUTPUT_DIR, ...f.subfolder.replace(/\\/g, '/').split('/'), f.filename);
    // 缓存命中的输出节点也列在 history 里，但不写新文件（上一张拍完已删）：跳过
    if (!existsSync(local)) { console.log(`\n  ${f.filename} 是缓存命中的输出节点列出来的，没有新文件`); continue; }
    const buf = readFileSync(local);
    texts[f.filename] = pngTexts(buf);
    // 同一次运行里缓存命中的输出节点（T2T / 前几条路线）也列出来，它们的 PNG 嵌的是上一次的 prompt：取节点最多的那份（这次运行的整张图）
    if (texts[f.filename].prompt) { const p = JSON.parse(texts[f.filename].prompt); if (!api || Object.keys(p).length > Object.keys(api).length) api = p; }
    if (tag) {
      const dir = join(L4_FRONT_DIR, tag);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, f.filename), buf);
      if (texts[f.filename].prompt) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.api.json')), texts[f.filename].prompt);
      if (texts[f.filename].workflow) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.workflow.json')), texts[f.filename].workflow);
    }
    extra[f.filename] = { buf, size: pngSize(buf), file: f };
    // 不马上删：同一批里后面的真出图（底图 / 前几条路线走缓存）节点上的预览要读这些文件，整批跑完再删（主流程末尾）
    l4Deferred.push(local);
    l4Products.push(`${f.subfolder}/${f.filename}`);
  }
  if (tag) console.log(`\n  产物已存 figures-out/l4-front/${tag}/（${Object.keys(extra).join(', ')}）`);
  const check = (re, ref) => {
    const hit = Object.entries(extra).find(([name]) => re.test(name));
    if (!hit) throw new Error(`${id}：产物里没有匹配 ${re} 的文件：${JSON.stringify(Object.keys(extra))}`);
    if (ref) { const c = samePixels(ref, join(L4_FRONT_DIR, tag, hit[0])); if (c !== true) throw new Error(`${id} 的产物 ${hit[0]} 和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${c}）`); console.log(`\n  ${hit[0]}（${hit[1].size.width}×${hit[1].size.height}）与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`); }
    return hit[1];
  };
  if (expect) { const bad = expect(api, extra, check); if (bad.length) throw new Error(`${id} 的 prompt 不对：${bad.join('；')}`); console.log(`\n  prompt 核过`); }
  const more = after ? await after({ page, entry, outs, extra, api, check }) : {};
  return { png, extra: more || {}, file: outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ') };
}

/** L4_NEW 里某个节点的落点（图坐标） */
const l4Pos = (key) => L4_NEW.find((n) => n.key === key).pos;
/** 第 14–17 步的近景：第 1–12 步和前几次改名真实做完，最后一次改名回车之后括号那一条（改过的那一行框出） */
async function renameDoneShot(page, id, renames) {
  await l4ZoomedSix(page);
  let r;
  for (const [idx, to] of renames) r = await renameSlotL4(page, idx, to);
  return shot(page, insideClip(r.after, bracketRect(r.after), { pad: 40, minW: 900, minH: 420 }), id, [{ kind: 'box', x: r.after.slots[renames.at(-1)[0]].screen.x - 8, y: r.after.slots[renames.at(-1)[0]].screen.y - 10, w: 60 + 130 * r.after.scale, h: 20, color: C.green }]);
}
/** 第 73–75 步：在路线 B 的 K采样器 下面加一个 浮点数（搜索框回车、挪到正下方点一下），「值」点一下、Ctrl+A、输 value、回车（真实输入）；连同上面的 K采样器 和前几个 浮点数 入镜 */
async function floatValueShot(page, id, step, key, value, prevFloats) {
  const a = await addNodeL4(page, step, 'PrimitiveFloat', l4Pos(key), { around: [L4_ID.ksB, ...prevFloats], shift: [0, 60] });
  await typeWidget(page, a.id, 'value', value);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('填完值后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(a.id)}, ks: ${N(L4_ID.ksB)}, prev: [${prevFloats.map((i) => N(i)).join(', ')}], v: ${W(a.id, 'value')}, o: ${S(`${a.id}-out-0`)}, text: document.querySelector('[data-node-id="${a.id}"]')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  浮点数（${a.id}）：值 ${value}；${r.text}`);
  return shot(page, l4Crop(union(r.n, ...r.prev.filter(Boolean), { x: r.ks.x, y: r.ks.y + r.ks.h - 50, w: r.ks.w, h: 50 }), { pad: 80, minW: 900, minH: 500 }, VP), id, [...rowPin(r.v, '①', C.green), dotPin(r.o, '②', (await page.call('slotColor', `${a.id}-out-0`)) || C.blue)]);
}
/** 第 49 / 66 步的近景：K采样器 和它左边的节点入镜，种子框右边的按钮（①）、步数（②）、cfg（③）、降噪（④）标出来 */
async function ksamplerParamsShot(page, id, step, nodeId, extraIds) {
  await l4Focus(page, step, [nodeId, ...extraIds], `({ n: ${N(nodeId)} })`, { pad: 80, minH: 600 });
  await ksamplerParamsL4(page, nodeId);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(nodeId)}, seed: ${W(nodeId, 'seed')}, steps: ${W(nodeId, 'steps')}, cfg: ${W(nodeId, 'cfg')}, den: ${W(nodeId, 'denoise')}, btn: ${valCtrl(nodeId)} })`);
  return shot(page, l4Crop(r.n, { pad: 80, minW: 900, minH: 600 }, VP), id, [pin(r.btn.x + r.btn.w / 2, r.btn.y - 24, '①', C.amber), { kind: 'box', x: r.seed.ctrl.x - 2, y: r.seed.ctrl.y - 2, w: r.seed.ctrl.w + 4, h: r.seed.ctrl.h + 4, color: C.green }, ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.den, '④', C.green)]);
}
// ---- 实验记录本（03-04 的三张是逐张累积的）----
const LAB_FILE_L4 = 'Anima/L4_A ~ L4_C', LAB_FILE_L4_DENOISE = 'Anima/L4_denoise';
const LAB_ROUTES_L4 = [
  { purpose: '放大三路线', result: 'A 最快一分钟左右，线条变实，没有新细节' },
  { purpose: '放大三路线', result: 'B 头发丝、樱花重新画了，线条略软，最常用' },
  { purpose: '放大三路线', result: 'C 边缘最干净，多一次编解码' },
].map((r) => ({ ...r, model: 'base-v1.0', seed: '42', resolution: '1024 → 1536', steps: '30', cfg: '4', file: LAB_FILE_L4 }));
const LAB_DENOISE_L4 = [
  { purpose: '二次采样 denoise 三档', result: '0.3：几乎不改，只锐化线条' },
  { purpose: '二次采样 denoise 三档', result: '0.4：补细节、不改构图，选它' },
  { purpose: '二次采样 denoise 三档', result: '0.5：眼睛和嘴变了一点，发丝重画最多' },
].map((r) => ({ ...r, file: LAB_FILE_L4_DENOISE }));
/** 课文第 72 → 91 → 97 步的实验记录本：三条路线三行（生成扫描，其它变量）、denoise 三行（生成扫描；新行带着上一行的 其它变量，第 91 步照课文清空）、今日基线 */
async function labL4(page, upto) {
  await openSite(page);
  const fill = async (from, rows) => {
    for (const [i, row] of rows.entries()) {
      const tr = '.lab-table tbody tr:nth-child(' + (from + i + 1) + ')';
      await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
      await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
      await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
      for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
    }
  };
  await labScan(page, 'other', '路线 A 只放大\n路线 B Latent 放大 + 二次采样\n路线 C 放大模型 + 图生图');
  await fill(0, LAB_ROUTES_L4);
  let rows = 3;
  if (upto >= 91) {
    await labScan(page, 'denoise', '0.3, 0.4, 0.5'); await fill(rows, LAB_DENOISE_L4);
    // 票 26 冷跑记的：生成扫描 的新行 其它变量 也带着上一行的（路线 C 放大模型 + 图生图），课文第 91 步叫学习者清空
    for (let i = 0; i < 3; i++) await clearInto(page, `.lab-table tbody tr:nth-child(${rows + i + 1}) input[aria-label="其它变量"]`);
    rows += 3;
  }
  if (upto >= 97) {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(1)';
    for (const [label, v] of [['模型 / LoRA', 'base-v1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', '放大：路线 B，1.5×，二次采样 denoise 0.4，放大模型 4x_IllustrationJaNai']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  await page.evaluate(`document.activeElement?.blur?.(); true`);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}`);
  return st;
}

// ---------- 03-05 步骤图的辅助函数（上面的 l4-*（03-05）条目引用；各步的工作流状态在 l4l-stage.mjs） ----------
/** 走真实路径的几张（侧栏「工作流」点 L4、右键「另存为」L4_2048、点 × 收面板）：学习者 03-04 存下的 L4.json 放进服务端 workflows/，
 *  拍完连另存出来的 L4_2048.json 一起删。L4 是票 26 冷跑第 7 轮存下的那份（figures-out/coldrun/l4xx/baseline/L4-built-r7.json，sha256 8e9ec5f4…，不入库） */
const L4L_SERVER_FILES = ['L4.json', 'L4_2048.json'];
const L4L_BASELINE = join(ROOT, 'figures-out', 'coldrun', 'l4xx', 'baseline', 'L4-built-r7.json');
const L4L_BASELINE_SHA = '8e9ec5f4a27a0adef411b1814da96d7b8f91372113643b0713353c66424be79b';
async function installL4L() {
  const before = await listWorkflows();
  const clash = [...L4L_SERVER_FILES, 'T2T.json', 'L1.json', 'L1_subgraph.json', 'L2.json', 'L2_label.json', 'L3.json', 'L3_lora.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  const sha = sha256Sync(L4L_BASELINE);
  if (sha !== L4L_BASELINE_SHA) throw new Error(`${L4L_BASELINE.replace(ROOT + '/', '')} 的 sha256 是 ${sha}，不是 8e9ec5f4…`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  copyFileSync(L4L_BASELINE, join(USER_DIR, 'workflows', 'L4.json'));
}
async function removeL4L() {
  for (const f of L4L_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
/** 第 1 步：点侧栏「工作流」，再点列表里的 L4（19 个节点、03-04 存下时的视图 61.6%），面板留着不收，右侧面板也开着（第 1 步要说 Anima/L4_B 的 保存图像 在它后面） */
async function openL4PanelL4L(page) {
  await hideOverlays(page);
  await page.call('rightPanel', true);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'L4', 19);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; const n = app.graph._nodes.find((x) => String(x.id) === '${L4L_SG_ID}'); return { row: P.workflowRow('L4'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, sg: P.nodeRect(${L4L_SG_ID}), ks: P.nodeRect(${KS_B}), saveB: P.nodeRect(${SAVE_B}), upmodel: P.nodeRect(${UPMODEL_ID}), dots: n.outputs.map((o, i) => P.slotRect(${L4L_SG_ID}, '${L4L_SG_ID}-out-' + i)), outs: n.outputs.map((o) => o.label || o.name), ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, right: P.rightPanelRect(), rightPanelBtn: P.t2tPanelRect() }; })()`);
  if (!/L4\.json$/.test(r.active || '') || r.nodes !== 19 || !r.row || !r.panel?.w || r.dots.filter(Boolean).length !== 6) throw new Error(`点列表里的 L4 后画布不是上一课存的 19 个节点 / 六个口：${JSON.stringify({ active: r.active, nodes: r.nodes, dots: r.dots.filter(Boolean).length })}`);
  return r;
}
/** 第 2 步：在 L4 的标签页上点右键「另存为」、输 L4_2048 回车（真实的另存为，写 workflows/L4_2048.json，after 钩子删）；面板被关掉就再打开 */
async function l4lSavedAs(page) {
  await openL4PanelL4L(page);
  await saveAsTab(page, 'L4', 'L4_2048');
  if (!(await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`))) await openWorkflowPanel(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `({ tabs: P.tabs(), l4: P.tabRect('L4'), l4s: P.tabRect('L4_2048'), rowL4: P.workflowRow('L4'), rowL4s: P.workflowRow('L4_2048'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
  if (!/L4_2048\.json$/.test(r.active || '') || r.nodes !== 19 || !r.l4 || !r.l4s || !r.rowL4 || !r.rowL4s || !r.panel?.w || r.ov.length) throw new Error('另存为 L4_2048 之后的状态不对：' + JSON.stringify(r));
  const wf = await listWorkflows();
  if (!wf.includes('L4_2048.json') || !wf.includes('L4.json')) throw new Error('另存为后服务端 workflows/ 里没有 L4.json / L4_2048.json：' + JSON.stringify(wf));
  return r;
}
/** 第 1–4 步真实做一遍。stop：做到第几步就停（1 打开 L4、2 另存、4 收面板）；返回每一步的量测 */
async function l4lSteps1to4(page, stop = 4) {
  const open = await openL4PanelL4L(page);
  if (stop === 1) return { open };
  const saved = await l4lSavedAs(page);
  if (stop <= 3) return { open, saved };
  await closeSidebarPanel(page);
  await page.parkMouse(1500, 950); await sleep(400);
  await hideOverlays(page);
  const s4 = await rects(page, `({ panel: P.domRect('[data-testid=workflows-sidebar]'), sg: P.nodeRect(${L4L_SG_ID}), dots: [0, 1, 2, 3, 4, 5].map((i) => P.slotRect(${L4L_SG_ID}, '${L4L_SG_ID}-out-' + i)), ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 30)) })`);
  if (s4.panel || s4.nodes !== 19 || s4.dots.filter(Boolean).length !== 6) throw new Error('点 × 收面板之后不对：' + JSON.stringify(s4));
  return { open, saved, s4 };
}
/** 03-05 的近景裁剪：同 l4Crop（左缘不进图标栏） */
const l4lCrop = (rect, opts, vw) => l4Crop(rect, opts, vw);
/** 把视图摆成 view（{ scale, offset }，L4_VIEW / L4L_VIEW 这种存下来时或拖过画布的视图） */
async function setView(page, view) {
  await page.evaluate(`(() => { app.canvas.ds.scale = ${view.scale}; app.canvas.ds.offset = [${view.offset[0]}, ${view.offset[1]}]; app.canvas.setDirty(true, true); return true; })()`);
  await page.call('nextFrame');
}
async function l4lView(page, step, ids, { scale = null, vw = VP, shift = [0, 0], view = null } = {}) {
  await stage(page, l4lStage(step), 'L4_2048');
  if (view) await setView(page, view);
  else { const s = scale ?? Math.min(1, await spanScale(page, ids, vw)); await centerOn(page, ids, { scale: s, vw, shift }); }
  await blurWidget(page);
  return page.evaluate(`app.canvas.ds.scale`);
}
/** 外层的近景：摆好第 step 步，ids 入镜，读矩形、裁剪 */
async function l4lFocus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0], view = null } = {}) {
  const s = await l4lView(page, step, ids, { scale, vw, shift, view });
  const r = await rects(page, rectExpr);
  return { r, clip: l4lCrop(union(...flatten(r)), { pad, minW, minH }, vw), scale: s };
}
/** 第 N 步在 dropPos（图坐标，节点左上角）加一个节点：摆好上一步，把相关的节点和落点摆进视口（或者按 view 固定视图），在落点右下的空白处单击一下、双击、输类名、回车、挪到位置点一下（addViaSearch）。
 *  核 app.graph._nodes 最后一个的 type 和位置。返回新节点 id（字符串）、控件值和当时的缩放 */
async function addNodeL4L(page, step, typeName, dropPos, { around = [], vw = VP, maxScale = 1, shift = [0, 0], view = null } = {}) {
  await stage(page, l4lStage(step - 1), 'L4_2048');
  if (view) await setView(page, view);
  else {
    const { want, scale } = await l4Around(page, dropPos, around, vw, maxScale);
    await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2 + shift[0], 44 + (vw[1] - 44) / 2 + shift[1]]);
  }
  await page.call('nextFrame');
  await blurWidget(page);
  const at = await page.call('toScreen', dropPos[0] + 60, dropPos[1] + 50);
  if (at.x < 70 || at.y < 60 || at.x > vw[0] - 20 || at.y > vw[1] - 20) throw new Error(`双击点 (${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 出视口了`);
  const on = await page.evaluate(`!!document.elementFromPoint(${Math.round(at.x)}, ${Math.round(at.y)})?.closest('[data-node-id], button, [role=dialog]')`);
  if (on) throw new Error(`(${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 不在空白画布上`);
  await page.click(at.x + 6, at.y + 6); await sleep(400);
  const scale = await page.evaluate(`app.canvas.ds.scale`);
  const id = await addViaSearch(page, { x: at.x, y: at.y }, typeName, dropPos);
  const fin = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.filter((x) => String(x.id) === '${id}').at(-1); return { id: String(n.id), type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), last: String(app.graph._nodes.at(-1).id), count: app.graph._nodes.length, widgets: (n.widgets || []).map((w) => w.name + '=' + String(w.value).slice(0, 40)), inputs: n.inputs.map((i) => i.name + ':' + i.type + (i.link != null ? '=linked' : '')), outputs: n.outputs.map((o) => o.name + ':' + o.type), showAdvanced: !!n.showAdvanced, links: app.graph.links.size, value: Object.fromEntries((n.widgets || []).map((w) => [w.name, w.value])), text: (__shot.nodeEl(String(n.id))?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300) }; })())`));
  if (fin.type !== typeName || fin.last !== id || Math.abs(fin.pos[0] - dropPos[0]) > 3 || Math.abs(fin.pos[1] - dropPos[1]) > 3) throw new Error(`加 ${typeName} 之后不对：${JSON.stringify({ fin, dropPos })}`);
  const settleAt = { x: Math.min(vw[0] - 120, Math.max(80, at.x + 160)), y: Math.min(vw[1] - 70, at.y + 240) };
  const left = await settleBlank(page, settleAt.x, settleAt.y, vw);
  if (left.length) throw new Error(`放下 ${typeName} 之后还有弹层：${JSON.stringify(left)}`);
  console.log(`\n  ${typeName}（${id}）放在 ${JSON.stringify(fin.pos)}：${fin.widgets.join(' | ')}；视图 ${scale.toFixed(3)}`);
  return { id, fin, scale, at };
}
/** 第 N 步的搜索框：摆好上一步（视图同 addNodeL4L），在落点右下的空白处单击、双击、输类名，第一条框出；Escape 收掉。rows：[{ k, re }] 要核的其它几行（第 k 条，从 0 数） */
async function searchShotL4L(page, id, step, typeName, firstRe, dropPos, { around = [], vw = VP, view = null, rows = [], maxScale = 1 } = {}) {
  await stage(page, l4lStage(step - 1), 'L4_2048');
  if (view) await setView(page, view);
  else {
    const { want, scale } = await l4Around(page, dropPos, around, vw, maxScale);
    await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  }
  await page.call('nextFrame');
  await blurWidget(page);
  const at = await page.call('toScreen', dropPos[0] + 60, dropPos[1] + 50);
  const on = await page.evaluate(`!!document.elementFromPoint(${Math.round(at.x)}, ${Math.round(at.y)})?.closest('[data-node-id], button, [role=dialog]')`);
  if (on) throw new Error(`(${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 不是空白画布`);
  await page.click(at.x + 6, at.y + 6); await sleep(400);
  await openSearch(page, { x: at.x, y: at.y });
  await page.insertText(typeName); await sleep(900);
  const r = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0); return { d: P.rect(d), rows: rows.slice(0, 5).map((e) => ({ t: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e) })) }; })()`);
  console.log(`\n  搜「${typeName}」：${r.rows.map((q) => q.t.slice(0, 60)).join(' | ')}`);
  if (!r.rows.length || !firstRe.test(r.rows[0].t)) throw new Error(`搜「${typeName}」的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  for (const [k, re] of rows) if (!r.rows[k] || !re.test(r.rows[k].t)) throw new Error(`搜「${typeName}」的第 ${k + 1} 条不是 ${re}：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.parkMouse(120, 990); await page.call('nextFrame');
  const png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 摆好第 step - 1 步、把两头（和 extraIds）摆进视口，再 dragLinkAt（空输入口）；截近景：① 在输出圆点外、② 在输入圆点外（两头挨得近时斜着错开）。pins 给了就用它 */
async function dragLinkL4L(page, id, step, outKey, inKey, { extraIds = [], outLinks = null, vw = VP, pad = 90, pins = null, shift = [0, 40], scale = null } = {}) {
  await stage(page, l4lStage(step - 1), 'L4_2048');
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const s = scale ?? await spanScale(page, [o, t, ...extraIds], vw);
  await centerOn(page, [o, t, ...extraIds], { scale: s, vw, shift });
  await blurWidget(page);
  await dragLinkAt(page, outKey, inKey, { outLinks });
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || C.blue;
  const ps = pins ? pins(r, color) : r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return { png: await shot(page, l4lCrop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw), id, ps), r, color };
}
/** 顶掉（真实拖动，第 43 步）：摆好第 step - 1 步，从 outKey 的输出圆点拖到已经接着线的 inKey 上松手。核对连线数不变、这条输入的来源换成 outKey 的节点、旧线没了；截近景 ① → ② */
async function replaceLinkL4L(page, id, step, outKey, inKey, { extraIds = [], oldFrom = null, vw = VP, pad = 90, scale = null } = {}) {
  await stage(page, l4lStage(step - 1), 'L4_2048');
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const s = scale ?? await spanScale(page, [o, t, ...extraIds], vw);
  await centerOn(page, [o, t, ...extraIds], { scale: s, vw, shift: [0, 40] });
  await blurWidget(page);
  const probe = `(() => { const g = app.graph; const t = g._nodes.find((n) => String(n.id) === '${t}'); const slot = ${inKey.split('-')[2]}; const l = t.inputs[slot].link; return { links: g.links.size, origin: l == null ? null : String(g.links.get(l).origin_id), old: l, popups: window.__shot.overlays().length }; })()`;
  const pre = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (pre.origin == null || (oldFrom != null && pre.origin !== String(oldFrom))) throw new Error(`${inKey} 上原来的线来自 ${pre.origin}（应来自 ${oldFrom}），谈不上顶掉`);
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(inKey)} })`);
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(800);
  const post = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (post.links !== pre.links || post.origin !== o || post.old === pre.old) { if (post.popups) await page.key('Escape'); throw new Error(`顶掉之后不对（连线数 ${pre.links}→${post.links}，${inKey} 的来源 ${pre.origin}→${post.origin}，旧线还在 ${post.old === pre.old}）`); }
  console.log(`\n  顶掉：${inKey} 原来从 ${pre.origin} 来，现在从 ${o} 来；连线数不变（${post.links}）`);
  if (post.popups) { await page.key('Escape'); throw new Error(`顶掉之后还留着弹层：${post.popups}`); }
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || C.blue;
  const ps = r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return { png: await shot(page, l4lCrop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw), id, ps), r, color, replaced: pre.origin };
}
/** 文本框 / 数字框真填（点一下、Ctrl+A、输入、回车），框住那一栏截近景。expect 给了就核控件值 */
async function typeWidgetShotL4L(page, id, step, nodeId, widgetName, text, { extraIds = [], vw = VP, pad = 100, pinText = '①', color = C.green, expect = null, minW = 900, minH = 500, scale = null, extra = '' } = {}) {
  const { r, clip } = await l4lFocus(page, step, [nodeId, ...extraIds], `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')}${extra ? ', ' + extra : ''} })`, { vw, pad, minW, minH, scale });
  await typeWidget(page, nodeId, widgetName, text, { expect });
  const left = await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
  if (left.length) throw new Error(`填完「${widgetName}」后还有弹层：${JSON.stringify(left)}`);
  const r2 = await rects(page, `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')}${extra ? ', ' + extra : ''} })`);
  console.log(`\n  「${widgetName}」填成 ${JSON.stringify(await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`))}`);
  return shot(page, l4lCrop(union(...flatten(r2)), { pad, minW, minH }, vw), id, [...rowPin(r2.w, pinText, color)]);
}
/** 第 21 步：点种子框右边的按钮 → 小面板里点「固定值」→ Esc；再填 种子 / 步数 / cfg / 降噪（真填）。近景：① 种子框右边的按钮、② 步数、③ cfg、④ 降噪，种子框框出 */
async function ksamplerParamsShotL4L(page, id, step, nodeId, extraIds, values = { seed: '42', steps: '25', cfg: '4', denoise: '0.3' }) {
  await l4lFocus(page, step, [nodeId, ...extraIds], `({ n: ${N(nodeId)} })`, { pad: 80, minH: 600 });
  await selectSeedMode(page, nodeId, '固定值');
  for (const [name, v] of Object.entries(values)) await typeWidget(page, nodeId, name, v);
  const st = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.find((x) => String(x.id) === '${nodeId}'); return { mode: n.widgets.find((w) => w.name === 'control_after_generate')?.value, values: n.widgets.map((w) => w.name + '=' + String(w.value)), ov: window.__shot.overlays().length }; })())`));
  if (st.mode !== 'fixed') throw new Error(`种子框右边的按钮还是「${st.mode}」，不是固定值：${JSON.stringify(st)}`);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(nodeId)}, seed: ${W(nodeId, 'seed')}, steps: ${W(nodeId, 'steps')}, cfg: ${W(nodeId, 'cfg')}, den: ${W(nodeId, 'denoise')}, btn: ${valCtrl(nodeId)} })`);
  console.log(`\n  K采样器 ${nodeId}：${st.values.join(' ')}`);
  return shot(page, l4lCrop(r.n, { pad: 80, minW: 900, minH: 600 }, VP), id, [pin(r.btn.x + r.btn.w / 2, r.btn.y - 24, '①', C.amber), { kind: 'box', x: r.seed.ctrl.x - 2, y: r.seed.ctrl.y - 2, w: r.seed.ctrl.w + 4, h: r.seed.ctrl.h + 4, color: C.green }, ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.den, '④', C.green)]);
}
/** 点「显示高级输入」（真实点击）之后新多出来的那几栏带着焦点圈，不把焦点拿开就截。step 是这一步（摆的是上一步） */
async function clickAdvancedShotL4L(page, nodeId, widgetName, id, step, extraIds = [], { vw = VP, pad = 90 } = {}) {
  await l4lFocus(page, step - 1, [nodeId, ...extraIds], `({ n: ${N(nodeId)} })`, { vw });
  const a = await clickAdvanced(page, nodeId, widgetName);
  await page.parkMouse(vw[0] - 120, vw[1] - 60);
  await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(nodeId)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`);
  const png = await shot(page, l4lCrop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw), id, []);
  await blurWidget(page);
  return { ...a, png };
}
/** 第 32 / 36 步：摆好上一步，点 LoRA加载器 的标题栏 + Ctrl+B（真按键），核对 mode 和 Bypassed 角标，点空白处取消选中，截近景（角标框出 / 没有角标） */
async function bypassShotL4L(page, id, step, { expect, badge }) {
  await l4lView(page, step - 1, [L4L_ID.lora, L4L_ID.latSize, L4L_ID.ks3], { scale: 1, shift: [0, 60] });
  await clickTitle(page, L4L_ID.lora);
  await pressCtrlB(page, { [L4L_ID.lora]: expect });
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('按完 Ctrl+B 鼠标挪开后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(L4L_ID.lora)}, latSize: ${N(L4L_ID.latSize)}, ks: ${N(L4L_ID.ks3)}, badge: P.textRect(/Bypassed/), has: /Bypassed/.test(document.querySelector('[data-node-id="${L4L_ID.lora}"]')?.innerText || ''), opacity: getComputedStyle(document.querySelector('[data-node-id="${L4L_ID.lora}"]')).opacity, sel: P.selectedIds(), mode: app.graph._nodes.find((x) => String(x.id) === '${L4L_ID.lora}').mode, lora: P.widget(${L4L_ID.lora}, 'lora_name') })`);
  if (r.has !== badge || (badge && !r.badge)) throw new Error(`Ctrl+B 之后角标${badge ? '该有没有' : '不该有却有'}：${JSON.stringify({ has: r.has, badge: r.badge, opacity: r.opacity })}`);
  console.log(`\n  Ctrl+B：mode ${r.mode}，Bypassed 角标 ${r.has}，opacity ${r.opacity}，选中 ${JSON.stringify(r.sel)}，LoRA名称 ${r.lora}`);
  return shot(page, l4lCrop(union(r.n, { x: r.latSize.x, y: r.latSize.y, w: r.latSize.w, h: 40 }), { pad: 90, minW: 900, minH: 500 }, VP), id, badge && r.badge ? [{ kind: 'box', x: r.badge.x - 8, y: r.badge.y - 5, w: r.badge.w + 16, h: r.badge.h + 10, color: C.amber }] : []);
}
/** 第 52 步：图像裁剪 面板里 比例 不动，X / Y / 宽度 / 高度 四个数字框真填（[data-widget-name=crop_region] 里第 2–5 个 input / 下拉）。近景：四个数框出 */
async function cropParamsShotL4L(page, id, step) {
  const idc = L4L_ID.crop;
  await l4lFocus(page, step - 1, [idc, L4L_ID.sharpen], `({ n: ${N(idc)} })`, { pad: 90, minH: 700 });
  const sel = `[data-node-id="${idc}"] [data-widget-name="crop_region"]`;
  const fields = await rects(page, `(() => { const els = [...P.nodeEl(${idc}).querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')]; return els.map((e) => ({ tag: e.tagName, role: e.getAttribute('role'), value: e.value ?? e.innerText.trim(), r: P.center(e), box: P.rect(e) })); })()`);
  console.log(`\n  图像裁剪 面板的框：${fields.map((f) => `${f.tag}${f.role ? '[' + f.role + ']' : ''}=${f.value}`).join(' | ')}`);
  if (fields.length < 5) throw new Error(`图像裁剪 面板里只找到 ${fields.length} 个框（要 比例 + 四个数）：${JSON.stringify(fields.map((f) => f.tag + '=' + f.value))}`);
  for (const [k, v] of [[1, '0'], [2, '448'], [3, '2048'], [4, '1152']]) {
    const f = fields[k];
    await page.click(f.r.x, f.r.y); await sleep(150);
    await page.key('a', { ctrl: true }); await sleep(100);
    await page.insertText(v); await sleep(150);
    await page.key('Enter'); await sleep(400);
  }
  await blurWidget(page);
  const st = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.find((x) => String(x.id) === '${idc}'); const els = [...window.__shot.nodeEl(${idc}).querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')]; return { region: n.widgets.find((w) => w.name === 'crop_region')?.value, values: n.widgets_values.map((v) => String(v)), fields: els.map((e) => ({ role: e.getAttribute('role'), value: e.value ?? e.innerText.trim(), box: window.__shot.rect(e) })), text: (window.__shot.nodeEl(${idc})?.innerText || '').replace(/\\s+/g, ' ') }; })())`));
  console.log(`\n  图像裁剪 填完：${JSON.stringify(st.region)}；面板文字「${st.text}」`);
  if (!st.region || st.region.x !== 0 || st.region.y !== 448 || st.region.width !== 2048 || st.region.height !== 1152) throw new Error(`图像裁剪 的 crop_region 填完是 ${JSON.stringify(st.region)}`);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(idc)}, fields: [...P.nodeEl(${idc}).querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')].map((e) => P.rect(e)) })`);
  return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 700 }, VP), id, [1, 2, 3, 4].map((k) => ({ kind: 'box', x: r.fields[k].x - 2, y: r.fields[k].y - 2, w: r.fields[k].w + 4, h: r.fields[k].h + 4, color: C.green })));
}
/** 第 68 步：Ultimate SD Upscale 填参数（真填）：seed 框右边的按钮 → 固定值 → Esc；seed 42、cfg 4、denoise 0.35；mode_type 选 Chess；tile_width / tile_height 1024。近景：改过的六栏框出 */
async function usduParamsShotL4L(page, id, step) {
  const idu = L4L_ID.usdu;
  await l4lFocus(page, step - 1, [idu, L4L_SG_ID], `({ n: ${N(idu)} })`, { pad: 80, minH: 800, shift: [0, 0] });
  await selectSeedMode(page, idu, '固定值');
  for (const [name, v] of [['seed', '42'], ['cfg', '4'], ['denoise', '0.35']]) await typeWidget(page, idu, name, v);
  await selectComboL4(page, idu, 'mode_type', 'Chess');
  for (const [name, v] of [['tile_width', '1024'], ['tile_height', '1024']]) await typeWidget(page, idu, name, v);
  const st = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph._nodes.find((x) => String(x.id) === '${idu}'); return { mode: n.widgets.find((w) => w.name === 'control_after_generate')?.value, value: Object.fromEntries(n.widgets.map((w) => [w.name, w.value])), ov: window.__shot.overlays().length }; })())`));
  const want = { seed: 42, cfg: 4, denoise: 0.35, mode_type: 'Chess', tile_width: 1024, tile_height: 1024, steps: 20, upscale_by: 2, sampler_name: 'euler', scheduler: 'simple' };
  const bad = Object.entries(want).filter(([k, v]) => st.value[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(st.value[k])}（应 ${v}）`);
  if (st.mode !== 'fixed' || bad.length) throw new Error(`Ultimate SD Upscale 填完不对：mode ${st.mode}，${bad.join('；')}`);
  console.log(`\n  Ultimate SD Upscale：${Object.entries(st.value).map(([k, v]) => `${k}=${v}`).join(' ')}`);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error('填完之后还有弹层：' + JSON.stringify(left));
  const r = await rects(page, `({ n: ${N(idu)}, btn: ${valCtrl(idu)}, seed: ${W(idu, 'seed')}, cfg: ${W(idu, 'cfg')}, den: ${W(idu, 'denoise')}, mode: ${W(idu, 'mode_type')}, tw: ${W(idu, 'tile_width')}, th: ${W(idu, 'tile_height')}, text: (P.nodeEl(${idu})?.innerText || '').replace(/\\s+/g, ' ') })`);
  console.log(`\n  节点上的文字：${r.text.slice(0, 400)}`);
  return shot(page, l4lCrop(r.n, { pad: 80, minW: 900, minH: 800 }, VP), id, [pinBeside(r.seed.row, '①', C.amber, 'left'), ...[r.seed, r.cfg, r.den, r.mode, r.tw, r.th].flatMap((w) => { const b = { ...w.ctrl }; return [{ kind: 'box', x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4, color: C.green }]; })]);
}
/** 整幅画布（03-05）：把全部节点（含标题栏，窄节点按画出来的 225 算）摆进视口，左上角在 anchor，缩放 = min(maxScale, 放得下)；返回 { all, ...rectExpr 读到的 } 和整幅的裁剪框 */
async function l4lCanvas(page, step, rectExpr, { vw = VP_L4L, maxScale = 0.85, anchor = [106, 94], view = null } = {}) {
  await stage(page, l4lStage(step), 'L4_2048');
  if (view) await setView(page, view);
  else {
    const bb = await page.evaluate(`JSON.stringify((() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return b; })())`).then(JSON.parse);
    const s = Math.min(maxScale, (vw[0] - anchor[0] - 40) / (bb.x1 - bb.x0), (vw[1] - anchor[1] - 50) / (bb.y1 - bb.y0));
    await page.call('place', s, [bb.x0, bb.y0], anchor);
  }
  await page.call('nextFrame');
  await blurWidget(page);
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return P.rectOf(b); })()`);
  const clip = { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(vw[0], Math.ceil(all.x + all.w + 60)) - CANVAS_MIN.x, height: Math.min(vw[1], Math.max(Math.ceil(all.y + all.h + 60), CANVAS_MIN.y + 700)) - CANVAS_MIN.y };
  return { all, scale: await page.evaluate(`app.canvas.ds.scale`), ...(rectExpr ? await rects(page, rectExpr) : {}), clip };
}
const l4lCanvasRects = (ids) => `({ neu: [${ids.map((i) => N(i)).join(', ')}], zoom: P.textRect(/^\\d+%$/) })`;
/** 第 59 步：在画布上方的空白处按住左键往下拖 L4_DRAG_DOWN_PX（真实拖动），核 ds.offset 挪对了、没拖成框选 */
async function dragCanvasDownL4L(page) {
  const from = { x: 600, y: 300 };
  const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${from.x}, ${from.y}); return el ? el.tagName + ' w=' + Math.round(el.getBoundingClientRect().width) + (el.closest('[data-node-id], button') ? ' node/button' : '') : 'none'; })()`);
  if (!/^CANVAS w=1\d{3}$/.test(hit)) throw new Error(`(${from.x}, ${from.y}) 不是空白画布：${hit}`);
  const before = JSON.parse(await page.evaluate(`JSON.stringify({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] })`));
  await page.drag(from, { x: from.x, y: from.y + L4_DRAG_DOWN_PX }, { steps: 12 }); await sleep(700);
  await page.parkMouse(1500, 950);
  const after = JSON.parse(await page.evaluate(`JSON.stringify({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], sel: window.__shot.selectedIds(), up: window.__shot.nodeRect(${UPMODEL_ID}) })`));
  const moved = after.offset[1] - before.offset[1];
  if (Math.abs(moved * after.scale - L4_DRAG_DOWN_PX) > 8 || after.sel.length) throw new Error(`拖画布之后 offset 只挪了 ${moved.toFixed(1)}（应挪 ${(L4_DRAG_DOWN_PX / after.scale).toFixed(1)}），或者拖成了框选：${JSON.stringify({ before: before.offset, after: after.offset, sel: after.sel })}`);
  if (after.up.y < 44) throw new Error(`拖完 加载放大模型 还在窗口顶上：y ${after.up.y.toFixed(0)}`);
  console.log(`\n  画布往下拖 ${L4_DRAG_DOWN_PX} px：offset ${before.offset.map((v) => v.toFixed(1))} → ${after.offset.map((v) => v.toFixed(1))}，加载放大模型 顶 y ${after.up.y.toFixed(0)}`);
  return after;
}
// ---- 真出图（03-05）：产物 output/Anima/L4_*.png，整批跑完再删 ----
const l4lProducts = [];
const l4lDeferred = [];
const L4L_FRONT_DIR = join(ROOT, 'figures-out', 'l4-front');
const L4L_REFS = { twoStage: join(ROOT, 'figures-out', 'l4b', 'l4b-two-stage_00001_.png'), l4b: join(ROOT, 'figures-out', 'l4-hires', 'd040_00002_.png') };
/** 两张 PNG 各缩到 edge × edge 并排（左 a 右 b，中间 gap），给 l4-lora-2048 / l4-sharpen 这种「两张并排」的图 */
async function sideBySide(a, b, { edge = 512, crop = null, gap = 24 } = {}) {
  const { default: sharp } = await import('sharp');
  const prep = async (buf) => { let s = sharp(buf); if (crop) s = s.extract(crop); return s.resize({ width: edge, height: edge, fit: 'fill' }).png().toBuffer(); };
  return stitchH(await Promise.all([prep(a), prep(b)]), gap);
}
/** 这一批真出图的产物在 figures-out/l4-front/ 里的目录（按课文顺序）：不清缓存的几张开跑前把它们拷回 output/Anima（上一个进程跑完删了），
 *  缓存命中的 保存图像 才读得到预览（学习者那边文件都在），不然节点上显示「图像加载失败」；拷回去的记进 l4lDeferred，整批跑完一起删 */
const L4L_FRONT_TAGS = ['l4-two-stage', 'l4-lora-2048', 'l4-2048-again', 'l4-sharpen', 'l4-crop-result', 'l4-tiled'];
const l4lRestored = new Set();
function restoreL4LProducts() {
  let n = 0;
  for (const t of L4L_FRONT_TAGS) {
    const d = join(L4L_FRONT_DIR, t);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter((x) => /^(T2T|L4_[A-Za-z0-9]+)_\d+_\.png$/.test(x))) {
      const dst = join(OUTPUT_DIR, 'Anima', f);
      if (existsSync(dst)) continue;
      copyFileSync(join(d, f), dst);
      l4lDeferred.push(dst); l4lProducts.push(`Anima/${f}`); l4lRestored.add(dst);
      n++;
    }
  }
  if (n) console.log(`\n  从 figures-out/l4-front/ 拷回 ${n} 张前几张的产物（缓存命中的 保存图像 要读预览）`);
}
/** 摆好某一步的 L4_2048（l4lStage(step)），点 Run 栏「运行」，等到 progressNode 在跑（进度 ≥ minProgress）时截一张（progressId）；fast 为真时不等进度（几秒就跑完的那几张：点完立刻截，记下 × 抓没抓到红的）。
 *  跑完核产物、逐字节比参照（expect(api, extra, check)），产物另存 figures-out/l4-front/<tag>/（PNG 加嵌的 api / workflow JSON，不入库、不进 MAP，只给票 29 对照）。
 *  free 为真时出图前 POST /free 清缓存；keepQueue 为真时留着任务队列浮层；after({ page, entry, outs, extra, api, check, secs }) 在产物删掉之前再截一张 / 拼图，返回的对象并进 extra */
async function l4lRunShot(page, id, step, { progressNode, minProgress = 0.4, progressId = id, extraIds = [], free = false, keepQueue = false, fast = false, tag = null, expect = null, after = null, vw = VP, shift = [0, 30], maxScale = 0.7, view = null } = {}) {
  await assertQueueEmpty({ free: free || process.env.L4_FREE === '1' });
  if (!free) restoreL4LProducts();
  await stage(page, l4lStage(step), 'L4_2048');
  const ratio = await page.evaluate(`String(window.__shot.widget(${L4L_RS_ID}, 'aspect_ratio'))`);
  if (ratio !== '1:1 (Square)') throw new Error(`分辨率选择器 的宽高比是「${ratio}」，不是 1:1 (Square)`);
  const ids = [...new Set([L4L_SG_ID, Number(String(progressNode).split(':')[0]), ...extraIds])];
  let scale;
  if (view) { await setView(page, view); scale = view.scale; }
  else { scale = Math.min(maxScale, await spanScale(page, ids, vw)); await centerOn(page, ids, { scale, vw, shift }); }
  await page.call('nextFrame');
  await blurWidget(page);
  await settle(page, vw[0] - 150, vw[1] - 80);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  const t0 = Date.now();
  let st = { p: 0, n: null };
  if (!fast) {
    while (Date.now() - t0 < 300000) { st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`)); if (st.p >= minProgress && st.n === String(progressNode)) break; await sleep(120); }
    if (st.n !== String(progressNode)) throw new Error(`没等到节点 ${progressNode} 的进度条（最后是 ${JSON.stringify(st)}）`);
  }
  const counterText = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' ') || ''`);
  if (!fast && !/^1 个活动任务/.test(counterText)) throw new Error(`Run 栏没显示「1 个活动任务」：「${counterText}」`);
  if (!keepQueue && !fast) await hideOverlays(page, 1500);
  else if (fast) { await page.evaluate(`(() => { document.querySelectorAll('.p-toast').forEach((e) => e.remove()); return true; })()`); }
  else if (keepQueue) { await page.evaluate(`(() => { for (const el of window.__shotHidden || []) if (!el.classList?.contains('litegraph-minimap')) el.style.removeProperty('display'); window.__shotHidden = (window.__shotHidden || []).filter((el) => el.classList?.contains('litegraph-minimap')); document.querySelectorAll('.p-toast').forEach((e) => e.remove()); return true; })()`); await page.call('rightPanel', false); await sleep(900); }
  await page.call('nextFrame');
  const ui = await rects(page, `(() => { const P = window.__shot; const q = document.querySelector('button[data-testid=queue-overlay-toggle]'); const all = P.textRect(/^全部\\s*[：:]\\s*\\d+%$/), cur = P.textRect(/^(K采样器|Ultimate SD Upscale)\\s*[：:]\\s*\\d+%$/); const cancel = document.querySelector('button[aria-label="取消当前任务"]'); return { run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(cancel), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), counterText: q?.innerText.replace(/\\s+/g, ' '), nodes: [${ids.join(', ')}].map((i) => P.nodeRect(i)), frames: [${ids.join(', ')}].map((i) => { const el = document.querySelector('[data-node-id="' + i + '"]'); if (!el) return null; const cs = getComputedStyle(el); return { id: String(i), cls: String(el.className).slice(0, 160) }; }), bars: [...document.querySelectorAll('[data-node-id] [class*=progress], [data-node-id] [role=progressbar]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.closest('[data-node-id]')?.getAttribute('data-node-id')), queue: ${keepQueue ? `{ all: all && { ...all }, cur: cur && { ...cur } }` : 'null'}, p: window.__shotProgress, n: window.__shotProgressNode, cancelOpacity: cancel ? getComputedStyle(cancel).opacity : null, cancelDisabled: cancel?.disabled }; })()`);
  const red = ui.cancelOpacity === '1' && ui.cancelDisabled === false;
  console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${ui.counterText}」，取消按钮 opacity ${ui.cancelOpacity}${fast ? (red ? '（× 红抓到了）' : '（× 已经变回灰色，没抓到红的瞬间）') : ''}；节点框 ${ui.frames.map((f) => f && `${f.id}:${f.cls.slice(0, 50)}`).join(' | ')}；DOM 进度条 ${JSON.stringify(ui.bars)}${ui.queue ? `；队列浮层「${ui.queue.all?.text}」「${ui.queue.cur?.text}」` : ''}`);
  if (!fast && !red) throw new Error('运行中的样子不对（要「1 个活动任务」、× 是红的）：' + JSON.stringify({ counterText: ui.counterText, cancelOpacity: ui.cancelOpacity }));
  const wantFrame = String(progressNode).split(':')[0];
  const frameNode = ui.nodes[ids.map(String).indexOf(wantFrame)];
  if (!frameNode) throw new Error(`画布上没有节点 ${wantFrame}`);
  const clip = { x: CANVAS_MIN.x, y: 0, width: vw[0] - CANVAS_MIN.x, height: Math.min(vw[1], Math.ceil(Math.max(...ui.nodes.filter(Boolean).map((n) => n.y + n.h)) + 50)) };
  const png = await shot(page, clip, progressId, [
    { kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber },
    ...(keepQueue && ui.queue.all && ui.queue.cur ? [{ kind: 'box', x: Math.min(ui.queue.all.x, ui.queue.cur.x) - 8, y: ui.queue.all.y - 4, w: Math.max(ui.queue.all.x + ui.queue.all.w, ui.queue.cur.x + ui.queue.cur.w) - Math.min(ui.queue.all.x, ui.queue.cur.x) + 16, h: ui.queue.cur.y + ui.queue.cur.h - ui.queue.all.y + 8, color: C.green }] : []),
    { kind: 'box', x: frameNode.x - 3, y: frameNode.y - 3, w: frameNode.w + 6, h: frameNode.h + 6, color: C.green },
  ]);
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const outs = outputFiles(entry);
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n  出图：${outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${secs} s）`);
  const texts = {}, extra = {};
  let api = null;
  for (const f of outs) {
    // 前端要预览图时服务端会在 output/ 根下出一张 ComfyUI_temp_*（history 里也列出来，服务端自己删）：不算产物
    if (/^ComfyUI_temp_/.test(f.filename)) { console.log(`\n  ${f.filename} 是前端要预览图时服务端出的临时文件，不算产物`); continue; }
    if (f.subfolder.replace(/\\/g, '/') !== 'Anima' || !/^(L4_[A-Za-z0-9]+|T2T)_\d+_\.png$/.test(f.filename)) throw new Error(`产物不在 output/Anima/L4_*.png：${f.subfolder}/${f.filename}`);
    const local = join(OUTPUT_DIR, ...f.subfolder.replace(/\\/g, '/').split('/'), f.filename);
    if (l4lRestored.has(local)) continue; // 拷回去的前几张的产物（缓存命中），不是这次写的；嵌的 prompt 是上一次的，不能拿来核
    if (!existsSync(local)) { console.log(`\n  ${f.filename} 是缓存命中的输出节点列出来的，没有新文件`); continue; }
    const buf = readFileSync(local);
    texts[f.filename] = pngTexts(buf);
    if (texts[f.filename].prompt) { const p = JSON.parse(texts[f.filename].prompt); if (!api || Object.keys(p).length > Object.keys(api).length) api = p; }
    if (tag) {
      const dir = join(L4L_FRONT_DIR, tag);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, f.filename), buf);
      if (texts[f.filename].prompt) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.api.json')), texts[f.filename].prompt);
      if (texts[f.filename].workflow) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.workflow.json')), texts[f.filename].workflow);
    }
    extra[f.filename] = { buf, size: pngSize(buf), file: f };
    l4lDeferred.push(local);
    l4lProducts.push(`${f.subfolder}/${f.filename}`);
  }
  if (tag) console.log(`\n  产物已存 figures-out/l4-front/${tag}/（${Object.keys(extra).join(', ')}）`);
  const check = (re, ref) => {
    const hit = Object.entries(extra).find(([name]) => re.test(name));
    if (!hit) throw new Error(`${id}：产物里没有匹配 ${re} 的文件：${JSON.stringify(Object.keys(extra))}`);
    if (ref) { const c = samePixels(ref, join(OUTPUT_DIR, 'Anima', hit[0])); if (c !== true) throw new Error(`${id} 的产物 ${hit[0]} 和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${c}）`); console.log(`\n  ${hit[0]}（${hit[1].size.width}×${hit[1].size.height}）与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`); }
    return hit[1];
  };
  if (expect) { const bad = expect(api, extra, check); if (bad.length) throw new Error(`${id} 的 prompt 不对：${bad.join('；')}`); console.log(`\n  prompt 核过`); }
  const more = after ? await after({ page, entry, outs, extra, api, check, secs }) : {};
  return { png, extra: more || {}, file: outs.map((f) => `${f.subfolder}/${f.filename}`).join(', '), compare: true, red };
}
/** 把一张真出图的结果登记进站：figures-out/<id>/<id>_00001_.png 加嵌的 api / workflow JSON（prepare-site.mjs 的 MAP 按 <id> 登记，原图进 Releases 的 zip） */
function saveResult(id, buf, texts) {
  const dir = join(ROOT, 'figures-out', id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}_00001_.png`), buf);
  if (texts.prompt) writeFileSync(join(dir, `${id}.api.json`), texts.prompt);
  if (texts.workflow) writeFileSync(join(dir, `${id}.workflow.json`), texts.workflow);
  console.log(`\n  结果图已存 figures-out/${id}/（${pngSize(buf).width}×${pngSize(buf).height}，嵌 ${Object.keys(texts).join(' / ')}）`);
}
/** prompt 里某节点某输入的来源（连线写成 ["源 id", 槽位]） */
const apiSrc = (api, nid, input) => { const v = api[String(nid)]?.inputs?.[input]; return Array.isArray(v) ? String(v[0]) : v == null ? null : String(v); };
// ---- 实验记录本（03-05 的两张是逐张累积的：先补上 03-04 留下的 3 + 3 + 基线，再「生成扫描」五行，再加今日基线）----
const LAB_FILE_L4L = 'Anima/L4_2048 ~ L4_tiled';
const LAB_VALUES_L4L = '两段放大 2048² highres LoRA\n两段放大 不挂 LoRA\n锐化 alpha 0.4\n裁切 16:9';
const LAB_VALUE_L4L_TILED = '分块放大 2× tile 1024 denoise 0.35';
/** 五行的结论（课文说手写：这里照课文第 31 / 35 / 48 / 58 / 74 步的读图各写一句，记录本的检查才不提醒「没写结论」） */
const LAB_RESULTS_L4L = ['和课文那张一样，头发丝、花瓣多一层细节', '构图一样，头发高光和花瓣纹理稀一点', '线条变实、发丝分明，边缘没有亮边', '脸在正中，上下各去掉 448', '四块看不出接缝，块间质感略有差别'];
/** 课文第 75 → 76 步的实验记录本：03-04 的六行 + 基线（labL4）→「生成扫描」其它变量 四行（新行带着上一行的 目的 和今日基线的 denoise 1 / steps 30，照课文逐列改）→
 *  分块放大那一行另起一次「生成扫描」（它 steps 20 / denoise 0.35，和四行同一次扫描时记录本报错「同时改了 steps、denoise、其它变量」：一个实验 ID = 一次扫描 = 一个变量，记录本给它下一个 ID）→ 五行的 结论 手写 → 今日基线 */
async function labL4L(page, upto) {
  await openSite(page);
  await labL4(page, 97);
  const fill = async (row, last) => {
    const tr = `.lab-table tbody tr:nth-child(${row})`;
    await typeInto(page, `${tr} input[aria-label="目的"]`, '放大到 2048²');
    await typeInto(page, `${tr} input[aria-label="分辨率"]`, '1024 → 2048');
    await typeInto(page, `${tr} input[aria-label="seed"]`, '42');
    await typeInto(page, `${tr} input[aria-label="steps"]`, last ? '20' : '25');
    await typeInto(page, `${tr} input[aria-label="cfg"]`, '4');
    await typeInto(page, `${tr} input[aria-label="denoise"]`, last ? '0.35' : '0.3');
    await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, LAB_FILE_L4L);
    await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, LAB_RESULTS_L4L[row - 7]);
  };
  await labScan(page, 'other', LAB_VALUES_L4L);
  for (let i = 0; i < 4; i++) await fill(7 + i, false);
  await labScan(page, 'other', LAB_VALUE_L4L_TILED);
  await fill(11, true);
  if (upto >= 76) {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(2)';
    for (const [label, v] of [['模型 / LoRA', 'base-v1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', '2048²：路线 B 两段，第二段 缩放Latent 2048 / 25 步 / denoise 0.3 / highres LoRA 1.0 / VAE解码（分块）；锐化 alpha 0.4']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  await page.evaluate(`document.activeElement?.blur?.(); true`);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' '), last: [...document.querySelectorAll('.lab-table tbody tr')].slice(6).map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')), baselines2: [...document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr')].map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')) })`);
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}\n  新五行：${st.last.join('\n          ')}${upto >= 76 ? '\n  今日基线：' + st.baselines2.join('\n          ') : ''}`);
  if (st.rows !== 11 || st.findings.some((f) => /error|warn/.test(f))) throw new Error(`实验记录本的状态不对（${st.rows} 行，检查结果 ${st.text}）：${st.findings.join(' | ')}`);
  return st;
}

// ---------- 04-01 步骤图的辅助函数（上面的 l5-* 条目引用；各步的工作流状态在 l5-stage.mjs） ----------
/** 走真实路径的几张（侧栏「工作流」点 T2T、右键「另存为」L5）：学习者 03-03 存下的 T2T.json 放进服务端 workflows/，拍完连另存出来的 L5.json 一起删
 *  （照 28 的 installL4L）。T2T 是票 23 冷跑第 3 轮存下的那份（figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json，sha256 d35d4b59…，不入库） */
const L5_SERVER_FILES = ['T2T.json', 'L5.json'];
async function installL5() {
  const before = await listWorkflows();
  const clash = [...L5_SERVER_FILES, 'L4.json', 'L4_2048.json', 'L1.json', 'L1_subgraph.json', 'L2.json', 'L2_label.json', 'L3.json', 'L3_lora.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  const sha = sha256Sync(T2T_BASELINE);
  if (sha !== T2T_BASELINE_SHA) throw new Error(`${T2T_BASELINE.replace(ROOT + '/', '')} 的 sha256 是 ${sha}，不是 d35d4b59…`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  copyFileSync(T2T_BASELINE, join(USER_DIR, 'workflows', 'T2T.json'));
}
async function removeL5() {
  for (const f of L5_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
const l5Tab = 'L5';
const l5Nodes = (ids) => `[${ids.map((i) => N(i)).join(', ')}]`;
/** 第 1 步：点侧栏「工作流」，再点列表里的 T2T（3 个节点、03-03 存下时的视图 82%），面板留着不收，右侧面板也开着 */
async function openT2TPanelL5(page) {
  await hideOverlays(page);
  await page.call('rightPanel', true);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'T2T', 3);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; const n = app.graph._nodes.find((x) => String(x.id) === '${L5_SG_ID}'); return { row: P.workflowRow('T2T'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, sg: ${N(L5_SG_ID)}, rs: ${N(L5_RS_ID)}, save: ${N(L5_SAVE_ID)}, out: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-out-0'), outs: n.outputs.map((o) => o.name), inNames: n.inputs.map((i) => i.name), prefix: P.widget(${L5_SAVE_ID}, 'filename_prefix'), ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, zoom: P.textRect(/^\\d+%$/), ov: P.overlays().map((o) => o.text.slice(0, 30)) }; })()`);
  if (!/T2T\.json$/.test(r.active || '') || r.nodes !== 3 || !r.row || !r.panel?.w || r.outs.join() !== 'IMAGE' || !r.out || r.inNames.length !== 10 || r.prefix !== 'Anima/T2T' || r.ov.length) throw new Error(`点列表里的 T2T 后画布不是上一课存的三个节点：${JSON.stringify({ active: r.active, nodes: r.nodes, outs: r.outs, prefix: r.prefix, ov: r.ov })}`);
  if (Math.abs(r.ds.scale - L5_T2T_VIEW.scale) > 0.01) throw new Error(`打开 T2T 时的缩放是 ${r.ds.scale.toFixed(3)}，不是存下时的 ${L5_T2T_VIEW.scale.toFixed(3)}`);
  return r;
}
/** 第 3 步：在 T2T 的标签页上点右键「另存为」、输 L5 回车（真实的另存为，写 workflows/L5.json，after 钩子删）。面板开着就收掉（第 2 步收过了） */
async function l5SavedAs(page) {
  await saveAsTab(page, 'T2T', 'L5');
  if (await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`)) await closeSidebarPanel(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `({ tabs: P.tabs(), t2t: P.tabRect('T2T'), l5: P.tabRect('L5'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
  if (!/L5\.json$/.test(r.active || '') || r.nodes !== 3 || !r.t2t || !r.l5 || r.panel?.w || r.ov.length) throw new Error('另存为 L5 之后的状态不对：' + JSON.stringify(r));
  const wf = await listWorkflows();
  if (!wf.includes('L5.json') || !wf.includes('T2T.json')) throw new Error('另存为后服务端 workflows/ 里没有 T2T.json / L5.json：' + JSON.stringify(wf));
  return r;
}
/** 第 2 步：点「工作流」面板右上角的 ×（真实点击），核列表没了、三个节点整个露出来 */
async function l5PanelClosed(page) {
  await closeSidebarPanel(page);
  await page.parkMouse(1500, 950); await sleep(400);
  await hideOverlays(page);
  const s = await rects(page, `({ panel: P.domRect('[data-testid=workflows-sidebar]'), sg: ${N(L5_SG_ID)}, rs: ${N(L5_RS_ID)}, save: ${N(L5_SAVE_ID)}, out: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-out-0'), enter: P.domRect('[data-node-id="${L5_SG_ID}"] button')?.h, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 30)), text: (P.nodeEl(${L5_SG_ID})?.innerText || '').replace(/\\s+/g, ' ').slice(0, 200) })`);
  if (s.panel || s.nodes !== 3 || !s.out || s.rs.x < 56) throw new Error('点 × 收面板之后不对：' + JSON.stringify(s));
  return s;
}
/** 第 4 步：鼠标放到 保存图像 右边的空白处（L5_ZOOM_AT），滚轮向下滚四下（真实滚轮），缩放从 82% 到 56% 左右 */
async function l5Zoom(page) {
  const [x, y] = L5_ZOOM_AT;
  const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${x}, ${y}); return el ? el.tagName + (el.closest('[data-node-id], button, [role=dialog]') ? ' node/button' : '') : 'none'; })()`);
  if (!/^CANVAS$/.test(hit)) throw new Error(`(${x}, ${y}) 不是空白画布：${hit}`);
  const before = await rects(page, `({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], zoom: P.textRect(/^\\d+%$/) })`);
  await page.mouse('mouseMoved', x, y);
  for (let i = 0; i < 4; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: 120 }); await sleep(300); }
  await sleep(800);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const after = await rects(page, `({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], zoom: P.textRect(/^\\d+%$/), nodes: ${l5Nodes([L5_SG_ID, L5_RS_ID, L5_SAVE_ID])}, sel: P.selectedIds() })`);
  if (Math.abs(after.scale - L5_VIEW.scale) > 0.012 || after.sel.length) throw new Error(`滚轮四下之后缩放是 ${after.scale.toFixed(3)}（应 ${L5_VIEW.scale}），或者拖成了框选：${JSON.stringify(after.sel)}`);
  console.log(`\n  滚轮四下：${before.zoom?.text ?? before.scale.toFixed(3)} → ${after.zoom?.text}（scale ${before.scale.toFixed(3)} → ${after.scale.toFixed(3)}，offset ${before.offset.map((v) => v.toFixed(1))} → ${after.offset.map((v) => v.toFixed(1))}）`);
  return { before, after };
}
/** 第 1–4 步真实做一遍。stop：做到第几步就停（1 打开 T2T、2 收面板、3 另存为、4 滚轮缩小） */
async function l5Steps1to4(page, stop = 4) {
  const open = await openT2TPanelL5(page);
  if (stop === 1) return { open };
  const s2 = await l5PanelClosed(page);
  if (stop === 2) return { open, s2 };
  const saved = await l5SavedAs(page);
  if (stop === 3) return { open, s2, saved };
  const zoom = await l5Zoom(page);
  return { open, s2, saved, zoom };
}
/** 子图里的量测：缩放 / 偏移、输入括号每一行的名字和屏幕位置、灰点、子图的输入名、从括号出来的内层线、几个要碰的内层节点和圆点、面包屑、弹层 */
const L5_INSIDE = `JSON.stringify((() => { const P = window.__shot; const ws = app.extensionManager.workflow; const sg = ws.activeSubgraph; if (!sg) return null; const inn = sg.inputNode, on = sg.outputNode; const ds = app.canvas.ds; const r = app.canvas.canvas.getBoundingClientRect(); const toS = (p) => ({ x: r.left + (p[0] + ds.offset[0]) * ds.scale, y: r.top + (p[1] + ds.offset[1]) * ds.scale }); const p = (s) => s._pos || s.pos; const byId = (id) => sg._nodes.find((n) => String(n.id) === String(id)); return { isSub: ws.isSubgraphActive, name: sg.name, scale: ds.scale, offset: [...ds.offset], inSlots: inn.slots.map((s) => ({ name: s.name, screen: toS(p(s)) })), inEmpty: inn.emptySlot ? { screen: toS(p(inn.emptySlot)), pos: [...p(inn.emptySlot)] } : null, inputs: sg.inputs.map((i) => i.name), fromIn: [...sg.links.values()].filter((l) => String(l.origin_id) === '-10').map((l) => l.origin_slot + '>' + l.target_id + '.' + l.target_slot).sort(), innerLinks: sg.links.size, nodesN: sg._nodes.length, right: P.t2tPanelRect(), leftPanel: P.domRect('[data-testid=workflows-sidebar]'), crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width, crumbText: (document.querySelector('[data-testid=subgraph-breadcrumb]')?.innerText || '').replace(/\\s+/g, ' '), sel: P.selectedIds(), ov: P.overlays().map((o) => o.text.slice(0, 30)), ks: P.nodeRect(31), ksTitle: P.titleRect(31), ksPos: byId(31)?.pos.map(Math.round), sw: P.nodeRect(36), apply: P.nodeRect(49), patch: P.nodeRect(50), applyPos: byId(49)?.pos.map(Math.round), patchPos: byId(50)?.pos.map(Math.round), patchName: byId(50)?.widgets.find((w) => w.name === 'name')?.value ?? null, applyIn: [0, 1, 2, 3, 4].map((k) => P.slotRect(49, '49-in-' + k)), applyOut: P.slotRect(49, '49-out-0'), swOut: P.slotRect(36, '36-out-0'), patchOut: P.slotRect(50, '50-out-0'), ksIn: [0, 1, 2, 3].map((k) => P.slotRect(31, '31-in-' + k)), ksModelFrom: (() => { const l = byId(31)?.inputs[0].link; return l == null ? null : String(sg.links.get(l).origin_id); })(), applyModelFrom: (() => { const l = byId(49)?.inputs[0].link; return l == null ? null : String(sg.links.get(l).origin_id); })(), applyPatchFrom: (() => { const l = byId(49)?.inputs[1].link; return l == null ? null : String(sg.links.get(l).origin_id); })(), applyImageFrom: (() => { const l = byId(49)?.inputs[2].link; return l == null ? null : String(sg.links.get(l).origin_id) + '.' + sg.links.get(l).origin_slot; })() }; })())`;
const l5Inside = async (page) => JSON.parse(await page.evaluate(L5_INSIDE));
/** 输入括号那一条（圆点 + 右边的名字）在屏幕上的矩形：弧线在圆点左边 14，名字最长约 105 图坐标（同 03-04 的 bracketRect） */
const inBracketRect = (s) => ({ x: s.inSlots[0].screen.x - 14, y: s.inSlots[0].screen.y - 14, w: 14 + 10 + 105 * s.scale, h: (s.inEmpty ? s.inEmpty.screen.y : s.inSlots.at(-1).screen.y) - s.inSlots[0].screen.y + 28 });
/** 当前显示的图（进了子图就是子图本身）的 id → 节点 */
const G = 'window.__shot.activeGraph()';
async function spanScaleG(page, ids, vw, g = 'app.graph') {
  const span = await page.evaluate(`(() => { const g = ${g}; const ns = ${JSON.stringify(ids)}.map((i) => g._nodes.find((n) => String(n.id) === String(i)) || (g.inputNode && String(i) === '-10' ? g.inputNode : null) || (g.outputNode && String(i) === '-20' ? g.outputNode : null)); if (ns.some((n) => !n)) throw new Error('画布上没有节点 ' + ${JSON.stringify(ids)}); const sz = (n) => n.size || [128, 100]; const x0 = Math.min(...ns.map((n) => n.pos[0])), x1 = Math.max(...ns.map((n) => n.pos[0] + Math.max(sz(n)[0], 225))), y0 = Math.min(...ns.map((n) => n.pos[1] - 30)), y1 = Math.max(...ns.map((n) => n.pos[1] + sz(n)[1])); return [x0, y0, x1, y1]; })()`);
  return Math.min(1, (vw[0] - 320) / Math.max(700, span[2] - span[0]), (vw[1] - 160) / Math.max(400, span[3] - span[1]));
}
async function centerOnG(page, nodeIds, { scale = 1, vw = VP, shift = [0, 0], g = 'app.graph' } = {}) {
  const c = await page.evaluate(`(() => { const g = ${g}; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const id of ${JSON.stringify(nodeIds)}) { const n = g._nodes.find((n) => String(n.id) === String(id)) || (g.inputNode && String(id) === '-10' ? g.inputNode : null) || (g.outputNode && String(id) === '-20' ? g.outputNode : null); if (!n) throw new Error('画布上没有节点 ' + id); const sz = n.size || [128, 100]; x0 = Math.min(x0, n.pos[0]); y0 = Math.min(y0, n.pos[1] - 30); x1 = Math.max(x1, n.pos[0] + Math.max(sz[0], 225)); y1 = Math.max(y1, n.pos[1] + sz[1]); } return [(x0 + x1) / 2, (y0 + y1) / 2]; })()`);
  await page.call('place', scale, c, [vw[0] / 2 + shift[0], vw[1] / 2 + shift[1]]);
  await page.call('nextFrame');
}
/** 摆好第 step 步，视图用 view（默认 L5_VIEW：第 4 步滚轮之后的 56%）；ids 给了就改成把它们摆进视口（scale 默认放得下就 1） */
async function l5View(page, step, ids = null, { scale = null, vw = VP, shift = [0, 0], view = L5_VIEW, panel = false } = {}) {
  await stage(page, l5Stage(step), l5Tab, { panel });
  if (ids) { const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw)); await centerOnG(page, ids, { scale: s, vw, shift }); }
  else if (view) await setView(page, view);
  await blurWidget(page);
  // 在空白处点一下：载入后前端把焦点落在某个数字框上（带蓝色高亮），光标拿开也去不掉，点一下空白才消
  if (!ids) await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
  return page.evaluate(`app.canvas.ds.scale`);
}
/** 外层的近景：摆好第 step 步，ids 入镜，读矩形、裁剪 */
async function l5Focus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0], panel = false } = {}) {
  const s = await l5View(page, step, ids, { scale, vw, shift, panel });
  const r = await rects(page, rectExpr);
  return { r, clip: l4lCrop(union(...flatten(r)), { pad, minW, minH }, vw), scale: s };
}
/** 摆好第 step 步的 L5，再进到 Anima T2T 的子图里（不走「进入子图」按钮，和它一样的结果）。ids 给了就把这些内层节点摆进视口，否则用 L5_IN_VIEW */
async function l5InsideView(page, step, { ids = null, scale = null, shift = [0, 0], vw = VP, view = L5_IN_VIEW, panel = false, outerView = L5_VIEW } = {}) {
  await stage(page, l5Stage(step), l5Tab, { panel });
  if (outerView) await setView(page, outerView);
  await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L5_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`);
  await sleep(1200);
  await hideOverlays(page);
  if (ids) { const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw, G)); await centerOnG(page, ids, { scale: s, vw, shift, g: G }); } else if (view) await setView(page, view);
  await blurWidget(page);
  return l5Inside(page);
}
/** 子图里的近景：摆好第 step 步、进子图、内层节点入镜，读矩形、裁剪（右边不超过右侧面板） */
async function l5InsideFocus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0], panel = false } = {}) {
  const s = await l5InsideView(page, step, { ids, scale, shift, vw, panel });
  const r = await rects(page, rectExpr);
  return { s, r, clip: insideClip(s, union(...flatten(r)), { pad, minW, minH, vw }), scale: s.scale };
}
/** 相关节节 + 落点那一块（新节点按 270 × 110 算）的图坐标包围盒，和把它放进视口的缩放（g：外层 app.graph / 子图 P.activeGraph()） */
async function l5Around(page, dropPos, around, vw, maxScale = 1, g = 'app.graph', newSize = [270, 110]) {
  const want = await page.evaluate(`JSON.stringify((() => { const g = ${g}; const ns = ${JSON.stringify(around)}.map((i) => g._nodes.find((n) => String(n.id) === String(i)) || (g.inputNode && String(i) === '-10' ? g.inputNode : null)).filter(Boolean); const x0 = Math.min(${dropPos[0]}, ...ns.map((n) => n.pos[0])), y0 = Math.min(${dropPos[1] - 30}, ...ns.map((n) => n.pos[1] - 30)); const x1 = Math.max(${dropPos[0]} + ${newSize[0]}, ...ns.map((n) => n.pos[0] + Math.max(n.size[0], 225))), y1 = Math.max(${dropPos[1]} + ${newSize[1]}, ...ns.map((n) => n.pos[1] + n.size[1])); return [x0, y0, x1, y1]; })())`).then(JSON.parse);
  return { want, scale: Math.min(maxScale, (vw[0] - 56 - 320) / Math.max(600, want[2] - want[0]), (vw[1] - 44 - 200) / Math.max(300, want[3] - want[1])) };
}
/** 在 dropPos（图坐标，节点左上角）右下的空白处单击一下、双击（返回搜索框的量测）；之前核过那一点是空白画布 */
async function openSearchAt(page, dropPos, vw) {
  await page.call('nextFrame');
  await blurWidget(page);
  const at = await page.call('toScreen', dropPos[0] + 60, dropPos[1] + 50);
  if (at.x < 70 || at.y < 60 || at.x > vw[0] - 20 || at.y > vw[1] - 20) throw new Error(`双击点 (${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 出视口了`);
  const on = await page.evaluate(`!!document.elementFromPoint(${Math.round(at.x)}, ${Math.round(at.y)})?.closest('[data-node-id], button, [role=dialog]')`);
  if (on) throw new Error(`(${at.x.toFixed(0)}, ${at.y.toFixed(0)}) 不在空白画布上`);
  // 双击之前先在空白处单击一下（放下一个节点之后紧接着的双击不开搜索框；节点四角有隐形的拖角，comfyui 技能 §6 第 40 / 41 条）
  await page.click(at.x + 6, at.y + 6); await sleep(400);
  const sb = await openSearch(page, { x: at.x, y: at.y });
  return { at, sb };
}
/** 搜索框里的几行（前 5 条）和对话框的矩形 */
const searchRows = (page) => rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0); return { d: P.rect(d), rows: rows.slice(0, 5).map((e) => ({ t: e.innerText.replace(/\\s+/g, ' '), r: P.rect(e) })) }; })()`);
/** 第 N 步的搜索框（外层 / 子图里）：摆好上一步，相关的节点和落点摆进视口，在落点右下的空白处单击、双击、输类名，第一条框出；Escape 收掉。rows：[{ k, re }] 要核的其它几行 */
async function searchShotL5(page, id, step, typeName, firstRe, dropPos, { around = [], vw = VP, inner = false, rows = [], maxScale = 1, panel = false } = {}) {
  if (inner) await stage(page, l5Stage(step - 1), l5Tab, { panel }), await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L5_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`), await sleep(1200);
  else await stage(page, l5Stage(step - 1), l5Tab, { panel });
  await hideOverlays(page);
  const { want, scale } = await l5Around(page, dropPos, around, vw, maxScale, inner ? G : 'app.graph');
  // 按 want 的中心摆
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  await page.insertText(typeName); await sleep(900);
  const r = await searchRows(page);
  console.log(`\n  搜「${typeName}」：${r.rows.map((q) => q.t.slice(0, 60)).join(' | ')}`);
  if (!r.rows.length || !firstRe.test(r.rows[0].t)) throw new Error(`搜「${typeName}」的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  for (const [k, re] of rows) if (!r.rows[k] || !re.test(r.rows[k].t)) throw new Error(`搜「${typeName}」的第 ${k + 1} 条不是 ${re}：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.parkMouse(120, 990); await page.call('nextFrame');
  const png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 第 N 步在 dropPos 加一个节点（外层 / 子图里）：摆好上一步、落点摆进视口、双击、输类名、回车、挪到位置点一下；核图里最后一个节点的 type 和位置 */
async function addNodeL5(page, step, typeName, dropPos, { around = [], vw = VP, maxScale = 1, inner = false, panel = false } = {}) {
  if (inner) await stage(page, l5Stage(step - 1), l5Tab, { panel }), await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L5_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`), await sleep(1200);
  else await stage(page, l5Stage(step - 1), l5Tab, { panel });
  await hideOverlays(page);
  const g = inner ? G : 'app.graph';
  const { want, scale } = await l5Around(page, dropPos, around, vw, maxScale, g);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  const before = await page.evaluate(`${g}._nodes.length`);
  await page.insertText(typeName); await sleep(800);
  await page.key('Enter'); await sleep(900);
  const n = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = ${g}; const n = g._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { id: String(n.id), type: n.type, pos: [...n.pos], scale: app.canvas.ds.scale }; })())`));
  if ((await page.evaluate(`${g}._nodes.length`)) !== before + 1 || n.type !== typeName) throw new Error(`回车后没加上 ${typeName}：${JSON.stringify({ n, before })}`);
  if ((await page.call('overlays')).length) throw new Error('回车后搜索框没关：' + JSON.stringify(await page.call('overlays')));
  const dx = (dropPos[0] - n.pos[0]) * n.scale, dy = (dropPos[1] - n.pos[1]) * n.scale;
  const target = { x: at.x + dx, y: at.y + dy };
  if (target.x < 60 || target.y < 50 || target.x > vw[0] - 20 || target.y > vw[1] - 70) throw new Error(`放节点的鼠标位置出视口了：${JSON.stringify({ at, n, dropPos, target })}`);
  await page.mouse('mouseMoved', at.x + dx / 2, at.y + dy / 2); await sleep(200);
  await page.mouse('mouseMoved', target.x, target.y); await sleep(300);
  await page.mouse('mouseMoved', target.x + 1, target.y + 1); await sleep(300);
  await page.click(target.x, target.y); await sleep(500);
  const fin = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = ${g}; const n = g._nodes.filter((x) => String(x.id) === '${n.id}').at(-1); return { id: String(n.id), type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), last: String(g._nodes.at(-1).id), count: g._nodes.length, widgets: (n.widgets || []).map((w) => w.name + '=' + String(w.value).slice(0, 50)), value: Object.fromEntries((n.widgets || []).map((w) => [w.name, w.value])), inputs: n.inputs.map((i) => i.name + ':' + i.type + (i.link != null ? '=linked' : '')), outputs: (n.outputs || []).map((o) => o.name + ':' + o.type), text: (window.__shot.nodeEl(String(n.id))?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300) }; })())`));
  if (fin.type !== typeName || fin.last !== n.id || Math.abs(fin.pos[0] - dropPos[0]) > 3 || Math.abs(fin.pos[1] - dropPos[1]) > 3) throw new Error(`加 ${typeName} 之后不对：${JSON.stringify({ fin, dropPos })}`);
  const left = await settleBlank(page, Math.min(vw[0] - 120, Math.max(80, at.x + 160)), Math.min(vw[1] - 70, at.y + 240), vw);
  if (left.length) throw new Error(`放下 ${typeName} 之后还有弹层：${JSON.stringify(left)}`);
  console.log(`\n  ${typeName}（${fin.id}）放在 ${JSON.stringify(fin.pos)}：${fin.widgets.join(' | ')}；视图 ${scale.toFixed(3)}；节点文字「${fin.text.slice(0, 160)}」`);
  return { id: fin.id, fin, scale, at };
}
/** 真实拖动（视图已摆好）：从 outKey 的输出圆点拖到 inKey 上松手。inKey 空着就是接上（连线 +1）；接着线就是顶掉（连线数不变、来源换了）。g：外层 / 子图 */
async function dragLinkG(page, outKey, inKey, { outLinks = null, g = 'app.graph' } = {}) {
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  const d = await rects(page, `({ out: ${S(outKey)}, inn: ${S(inKey)} })`);
  if (!d.out || !d.inn) throw new Error(`找不到 ${outKey} 或 ${inKey}`);
  const probe = `(() => { const g = ${g}; const ti = g._nodes.find((n) => String(n.id) === '${t}').inputs[${inKey.split('-')[2]}]; const l = ti.link; return { links: g.links.size, old: l, target: l == null ? null : String(g.links.get(l).origin_id), outLinks: (g._nodes.find((n) => String(n.id) === '${o}').outputs[${outKey.split('-')[2]}].links || []).length, popups: window.__shot.overlays().length }; })()`;
  const pre = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  await page.drag({ x: d.out.x + 4, y: d.out.y + 4 }, { x: d.inn.x + 4, y: d.inn.y + 4 }, { steps: 24, hold: 700 });
  await sleep(800);
  const post = JSON.parse(await page.evaluate(`JSON.stringify(${probe})`));
  if (post.popups) await page.key('Escape');
  const replacing = pre.target != null;
  const bad = replacing
    ? (post.links !== pre.links || post.target !== o || post.old === pre.old ? `连线数 ${pre.links}→${post.links}，${inKey} 的来源 ${pre.target}→${post.target}，旧线还在 ${post.old === pre.old}` : null)
    : (post.links !== pre.links + 1 || post.target !== o ? `连线 ${pre.links}→${post.links}，来源 ${post.target}（应为 ${o}）` : null);
  if (bad || post.popups) throw new Error(`从 ${outKey} 拖到 ${inKey} 上松手后不对：${bad}；弹层 ${post.popups}`);
  if (outLinks != null && post.outLinks !== outLinks) throw new Error(`${outKey} 现在接着 ${post.outLinks} 条线，不是 ${outLinks}`);
  console.log(`\n  ${outKey} → ${inKey}：${replacing ? `顶掉（原来从 ${pre.target} 来）` : '接上'}，连线 ${post.links}${outLinks != null ? `，${outKey} 接着 ${post.outLinks} 条` : ''}`);
  return { replaced: replacing ? pre.target : null, pre, post };
}
/** 摆好第 step - 1 步、把两头（和 extraIds）摆进视口，再真实拖线；截近景：① 在输出圆点外、② 在输入圆点外（两头挨得近时斜着错开）。inner：子图里的线 */
async function dragLinkL5(page, id, step, outKey, inKey, { extraIds = [], outLinks = null, vw = VP, pad = 90, pins = true, shift = [0, 40], scale = null, inner = false } = {}) {
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  let s;
  if (inner) s = await l5InsideView(page, step - 1, { ids: [o, t, ...extraIds], scale, shift, vw });
  else { await stage(page, l5Stage(step - 1), l5Tab); const sc = scale ?? await spanScaleG(page, [o, t, ...extraIds], vw); await centerOnG(page, [o, t, ...extraIds], { scale: sc, vw, shift }); await blurWidget(page); s = null; }
  await dragLinkG(page, outKey, inKey, { outLinks, g: inner ? G : 'app.graph' });
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await blurWidget(page);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || C.blue;
  const ps = !pins ? [] : r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  const clip = inner ? insideClip(s, union(...flatten(r)), { pad, minW: 900, minH: 500, vw }) : l4lCrop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw);
  return { png: await shot(page, clip, id, ps), r, color };
}
/** 文本框 / 数字框真填（点一下、Ctrl+A、输入、回车），框住那一栏截近景。inner：子图里的节点 */
async function typeWidgetShotL5(page, id, step, nodeId, widgetName, text, { extraIds = [], vw = VP, pad = 100, expect = null, minW = 900, minH = 500 } = {}) {
  const expr = `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`;
  const { clip } = await l5Focus(page, step, [nodeId, ...extraIds], expr, { vw, pad, minW, minH });
  await typeWidget(page, nodeId, widgetName, text, { expect });
  const left = await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
  if (left.length) throw new Error(`填完「${widgetName}」后还有弹层：${JSON.stringify(left)}`);
  const r2 = await rects(page, expr);
  console.log(`\n  「${widgetName}」填成 ${JSON.stringify(await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`))}`);
  return shot(page, l4lCrop(union(...flatten(r2)), { pad, minW, minH }, vw), id, [...rowPin(r2.w, '①', C.green)]);
}
/** 第 5 / 57 / 65 步：点 Anima T2T 底部的「进入子图」（真实点击），核 isSubgraphActive；返回进子图后的量测（前端「适应视图」给的视图） */
async function enterSubgraphL5(page) {
  const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${L5_SG_ID}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
  if (!b) throw new Error(`子图节点 ${L5_SG_ID} 底部没有「进入子图」`);
  await page.click(b.x, b.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) { if (Date.now() - t0 > 10000) throw new Error('点「进入子图」10 秒后还在外层'); await sleep(200); }
  await sleep(1500);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  await sleep(300);
  const s = await l5Inside(page);
  if (!s.isSub || !s.inEmpty || s.crumbs !== true) throw new Error('进子图之后的量测不对：' + JSON.stringify(s));
  console.log(`\n  进子图：${s.crumbText}；视图 ${s.scale.toFixed(3)} offset ${s.offset.map((v) => v.toFixed(1)).join(', ')}；括号 ${s.inputs.length} 行，灰点 (${s.inEmpty.screen.x.toFixed(0)}, ${s.inEmpty.screen.y.toFixed(0)})；${s.nodesN} 个内层节点；K采样器 ${JSON.stringify(s.ksPos)}`);
  return s;
}
/** 第 6 步：按住 K采样器 的标题栏往下拖（真实拖动）到 KS_DRAGGED_POS */
async function dragKSamplerDownL5(page) {
  const before = await l5Inside(page);
  const t = before.ksTitle;
  const dy = Math.round((KS_DRAGGED_POS[1] - before.ksPos[1]) * before.scale);
  const from = { x: t.x + t.w / 2, y: t.y + t.h / 2 }, to = { x: from.x, y: from.y + dy };
  if (to.y > 930) throw new Error(`K采样器 的标题栏往下拖 ${dy} px 会到底部控制条后面：y ${to.y.toFixed(0)}`);
  await page.drag(from, to, { steps: 20, hold: 500 }); await sleep(800);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const after = await l5Inside(page);
  if (Math.abs(after.ksPos[0] - KS_DRAGGED_POS[0]) > 3 || Math.abs(after.ksPos[1] - KS_DRAGGED_POS[1]) > 4 || after.ov.length) throw new Error(`拖完 K采样器 在 ${JSON.stringify(after.ksPos)}（应 ${JSON.stringify(KS_DRAGGED_POS)}），弹层 ${JSON.stringify(after.ov)}`);
  console.log(`\n  K采样器 从 ${JSON.stringify(before.ksPos)} 拖到 ${JSON.stringify(after.ksPos)}（鼠标 ${dy} px）；选中 ${JSON.stringify(after.sel)}`);
  return { before, after };
}
/** 第 15 步：把 应用 Anima LLLite 左边的「图像」输入圆点拖到输入括号最下面的灰点上松手（真实拖动），核子图定义多一项 image、一条内层线到 应用的 图像、没有弹层 */
async function exposeImageL5(page) {
  const before = await l5Inside(page);
  if (before.inputs.length !== 10 || !before.inEmpty || !before.applyIn[2]) throw new Error(`露 image 口之前括号里应有 10 行和一个灰点、应用 的 图像 圆点要在：${JSON.stringify({ inputs: before.inputs, empty: !!before.inEmpty, dot: !!before.applyIn[2] })}`);
  const dot = before.applyIn[2], to = before.inEmpty.screen;
  const on = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(to.x)}, ${Math.round(to.y)}); return el ? el.tagName : 'none'; })()`);
  if (on !== 'CANVAS') throw new Error(`灰点上 (${to.x.toFixed(0)}, ${to.y.toFixed(0)}) 不是画布而是 ${on}`);
  await page.drag({ x: dot.x + dot.w / 2, y: dot.y + dot.h / 2 }, { x: to.x, y: to.y }, { steps: 28, hold: 700 });
  await sleep(900);
  const after = await l5Inside(page);
  if (after.ov.length) await page.key('Escape');
  if (after.inputs.length !== 11 || after.inputs.at(-1) !== 'image' || !after.fromIn.includes('10>49.2') || after.innerLinks !== before.innerLinks + 1 || after.ov.length) throw new Error(`把 图像 拖到灰点上之后不对（inputs ${JSON.stringify(after.inputs)}，内层线 ${before.innerLinks} → ${after.innerLinks}，从括号出来的 ${JSON.stringify(after.fromIn)}，弹层 ${JSON.stringify(after.ov)}）`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  console.log(`\n  图像 → 灰点：括号里 ${after.inputs.join(' / ')}，内层线 ${after.innerLinks}，灰点下移到 y ${after.inEmpty.screen.y.toFixed(0)}`);
  return { before, after };
}
/** 第 16 / 59 / 67 步：点面包屑上的 L5（真实点击）回到外面，核面包屑没了、副本左上角多一个 image 圆点（strength 露了就再多一栏） */
async function l5BackOutside(page, { strength = false } = {}) {
  await clickBreadcrumbRoot(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  const r = await rects(page, `(() => { const P = window.__shot; const n = app.graph._nodes.find((x) => String(x.id) === '${L5_SG_ID}'); return { isSub: app.extensionManager.workflow.isSubgraphActive, nodes: app.graph._nodes.length, names: n.inputs.map((i) => i.name), size: [...n.size], sg: ${N(L5_SG_ID)}, rs: ${N(L5_RS_ID)}, save: ${N(L5_SAVE_ID)}, imageDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-10'), strengthDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-11'), strengthRow: ${W(L5_SG_ID, 'strength')}, widthDot: P.slotRect(${L5_SG_ID}, '${L5_SG_ID}-in-0'), crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, ov: P.overlays().map((o) => o.text.slice(0, 30)) }; })()`);
  if (r.isSub || r.crumbs || r.nodes < 3 || !r.imageDot || r.names.at(-1) !== (strength ? 'strength' : 'image') || (strength && (!r.strengthDot || !r.strengthRow?.ctrl))) throw new Error('回到外面之后副本不对：' + JSON.stringify(r));
  console.log(`\n  回到外面：副本 ${r.size.join('×')}，inputs ${r.names.join(',')}；视图 ${r.ds.scale.toFixed(3)}`);
  return r;
}
/** 第 17 步：点一下 Anima T2T 的标题栏、点工具栏的「编辑子图组件」（真实点击），等右面板换成两栏。返回节点、标题、工具栏、两栏的行 */
async function openEditorL5(page, step, { scale = 1, shift = [-330, 0] } = {}) {
  await l5View(page, step, [L5_SG_ID], { scale, shift, panel: true });
  const r = await rects(page, `({ sg: ${N(L5_SG_ID)}, title: P.titleRect(${L5_SG_ID})})`);
  const s = await selectSubgraph(page, r.title, L5_SG_ID);
  const edit = s.tb.buttons.find((b) => b.aria === '编辑子图组件');
  if (!edit || edit.covered) throw new Error('工具栏上没有可点的「编辑子图组件」：' + JSON.stringify(s.tb.buttons.map((b) => b.aria)));
  await page.click(edit.r.x + edit.r.w / 2, edit.r.y + edit.r.h / 2); await sleep(1200);
  const rows = await editorRows(page);
  if (!rows.shown.length || !rows.hidden.length) throw new Error('点「编辑子图组件」之后右面板没有两栏：' + JSON.stringify(rows));
  await page.parkMouse(1500, 990); await page.call('nextFrame');
  return { ...s, rows };
}
/** 第 49 / 50 步：在画布空白处双击、点搜索框顶上的「蓝图」页签（真实点击）；phase 'tab' 截页签换过去的样子，'rows' 再输 Depth Anything 截两条 */
async function searchBlueprintL5(page, id, step, phase, { dropPos, around = [], vw = VP, maxScale = 0.75 } = {}) {
  await stage(page, l5Stage(step - 1), l5Tab);
  await hideOverlays(page);
  const { want, scale } = await l5Around(page, dropPos, around, vw, maxScale);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  const tabSel = `[...document.querySelectorAll('[role=dialog] [role=tab], [role=dialog] button')].find((e) => (e.innerText || '').trim() === '蓝图' && e.getBoundingClientRect().height > 0)`;
  const tab = await rects(page, `({ tab: P.center(${tabSel}), tabs: [...document.querySelectorAll('[role=dialog] [role=tab], [role=dialog] button')].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 40 && (e.innerText || '').trim()).map((e) => ({ t: (e.innerText || '').trim().slice(0, 20), r: P.rect(e) })) })`);
  if (!tab.tab) throw new Error('搜索框里找不到「蓝图」页签：' + JSON.stringify(tab.tabs));
  await page.click(tab.tab.x, tab.tab.y); await sleep(1200);
  await page.parkMouse(120, 990); await page.call('nextFrame');
  const d = (await searchRows(page)).d;
  let png;
  if (phase === 'tab') {
    const text = await page.evaluate(`(() => { const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /搜索|search/i.test(d.innerText) && d.getBoundingClientRect().height > 100); return (d?.innerText || '').replace(/\\s+/g, ' ').slice(0, 400); })()`);
    console.log(`\n  「蓝图」页签下的文字：${text}`);
    if (!/Subgraph Blueprints/.test(text)) throw new Error(`「蓝图」页签下没有分组 Subgraph Blueprints：「${text}」`);
    png = await shot(page, searchClip(d), id, [{ kind: 'box', x: tab.tabs.find((t) => t.t === '蓝图').r.x - 3, y: tab.tabs.find((t) => t.t === '蓝图').r.y - 3, w: tab.tabs.find((t) => t.t === '蓝图').r.w + 6, h: tab.tabs.find((t) => t.t === '蓝图').r.h + 6, color: C.amber }]);
  } else {
    await page.click(d.x + d.w / 2, d.y + 30); await sleep(200);
    await page.insertText('Depth Anything'); await sleep(1200);
    const r = await searchRows(page);
    console.log(`\n  「蓝图」页签搜 Depth Anything：${r.rows.map((q) => q.t.slice(0, 90)).join(' | ')}`);
    if (r.rows.length !== 2 || !/^Image Depth Estimation \(Depth Anything 3\)/.test(r.rows[0].t) || !/^Video Depth Estimation \(Depth Anything 3\)/.test(r.rows[1].t)) throw new Error(`「蓝图」页签搜 Depth Anything 的结果不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
    await page.parkMouse(120, 990); await page.call('nextFrame');
    png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  }
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 第 51 步：「蓝图」页签里点 Image Depth Estimation (Depth Anything 3) 那一行，一个 400 × 360 的方块跟着鼠标走，挪到 dropPos 点一下；核新节点的 type 是蓝图 uuid、子图定义多了一个 */
async function addBlueprintL5(page, step, dropPos, { around = [], vw = VP, maxScale = 0.75 } = {}) {
  await stage(page, l5Stage(step - 1), l5Tab);
  await hideOverlays(page);
  const { want, scale } = await l5Around(page, dropPos, around, vw, maxScale, 'app.graph', [400, 360]);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  const tabSel = `[...document.querySelectorAll('[role=dialog] [role=tab], [role=dialog] button')].find((e) => (e.innerText || '').trim() === '蓝图' && e.getBoundingClientRect().height > 0)`;
  const tab = await rects(page, `({ tab: P.center(${tabSel}) })`);
  if (!tab.tab) throw new Error('搜索框里找不到「蓝图」页签');
  await page.click(tab.tab.x, tab.tab.y); await sleep(1000);
  await page.insertText('Depth Anything'); await sleep(1200);
  const r = await searchRows(page);
  if (!r.rows.length || !/^Image Depth Estimation \(Depth Anything 3\)/.test(r.rows[0].t)) throw new Error(`「蓝图」页签搜 Depth Anything 的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.click(r.rows[0].r.x + r.rows[0].r.w / 2, r.rows[0].r.y + r.rows[0].r.h / 2); await sleep(1500);
  const n = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = app.graph; const n = g._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { id: String(n.id), type: n.type, pos: [...n.pos], scale: app.canvas.ds.scale, count: g._nodes.length, defs: g.definitions?.subgraphs?.length ?? 0, isSub: !!(n.isSubgraphNode && n.isSubgraphNode()), sgName: n.subgraph?.name ?? null, ov: window.__shot.overlays().length }; })())`));
  if (!n.isSub || n.sgName !== BP_NAME || n.count !== 10 || n.ov) throw new Error(`点那一行之后跟着鼠标的不是 DA3 蓝图实例：${JSON.stringify(n)}`);
  // 先把鼠标挪到 dropPos 的屏幕位置附近（方块跟着鼠标走，但不是左上角对齐，下面按差值再挪一次）
  const target = await page.call('toScreen', dropPos[0], dropPos[1]);
  if (target.x < 60 || target.y < 50 || target.x > vw[0] - 300 || target.y > vw[1] - 280) throw new Error(`放蓝图的鼠标位置出视口了（蓝图 400 × 360）：${JSON.stringify({ at, n, dropPos, target })}`);
  const row = await rects(page, `({ c: P.center([...document.querySelectorAll('[data-testid=result-item]')].find((e) => /^Image Depth Estimation/.test((e.innerText || '').trim()) && e.getBoundingClientRect().height > 0)) })`);
  const from = row.c || at;
  await page.mouse('mouseMoved', from.x + (target.x - from.x) / 2, from.y + (target.y - from.y) / 2); await sleep(200);
  await page.mouse('mouseMoved', target.x, target.y); await sleep(300);
  // 方块不是左上角跟着鼠标（横向居中、略偏下）：读一次位置，按差值再挪一次
  let cur = JSON.parse(await page.evaluate(`JSON.stringify(app.graph._nodes.filter((x) => String(x.id) === '${n.id}').at(-1).pos.map((v) => +v.toFixed(1)))`));
  const d = { x: (dropPos[0] - cur[0]) * n.scale, y: (dropPos[1] - cur[1]) * n.scale };
  await page.mouse('mouseMoved', target.x + d.x, target.y + d.y); await sleep(300);
  await page.mouse('mouseMoved', target.x + d.x + 1, target.y + d.y + 1); await sleep(300);
  await page.click(target.x + d.x, target.y + d.y); await sleep(600);
  const fin = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = app.graph; const n = g._nodes.filter((x) => String(x.id) === '${n.id}').at(-1); return { id: String(n.id), type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), last: String(g._nodes.at(-1).id), count: g._nodes.length, size: [...n.size], inputs: n.inputs.map((i) => i.name + ':' + i.type + (i.widget ? '(w)' : '') + (i.link != null ? '=linked' : '')), outputs: n.outputs.map((o) => o.name + ':' + o.type), value: Object.fromEntries(n.widgets.map((w) => [w.name, w.value])), defs: (g.definitions?.subgraphs || []).map((d) => d.name), sgNodes: n.subgraph?._nodes.map((m) => m.type), sgInputs: n.subgraph?.inputs.map((i) => i.name), text: (window.__shot.nodeEl(String(n.id))?.innerText || '').replace(/\\s+/g, ' ').slice(0, 400), ov: window.__shot.overlays().length }; })())`));
  if (fin.type !== n.type || fin.last !== n.id || Math.abs(fin.pos[0] - dropPos[0]) > 3 || Math.abs(fin.pos[1] - dropPos[1]) > 3 || fin.ov || fin.sgNodes.join() !== 'DA3Render,DA3Inference,LoadDA3Model') throw new Error(`放蓝图之后不对：${JSON.stringify({ fin, dropPos })}`);
  const left = await settleBlank(page, Math.min(vw[0] - 120, Math.max(80, target.x + 420)), Math.min(vw[1] - 70, target.y - 60), vw);
  if (left.length) throw new Error(`放下蓝图之后还有弹层：${JSON.stringify(left)}`);
  console.log(`\n  蓝图实例（${fin.id}）放在 ${JSON.stringify(fin.pos)} ${fin.size.join('×')}：${Object.entries(fin.value).map(([k, v]) => k + '=' + v).join(' | ')}；定义 ${fin.defs.join(' / ')}；节点文字「${fin.text.slice(0, 200)}」`);
  return { id: fin.id, fin, scale };
}
/** 第 58 / 66 步：子图里 加载模型补丁 的 名称 下拉真点选（鼠标停在那一项上先截一张），核控件的值 */
async function selectComboInL5(page, step, widgetText, { hoverShot = null, vw = VP } = {}) {
  const id = L5_IN_PATCH;
  const sel = `[data-node-id="${id}"] [data-widget-name="name"] button[role=combobox]`;
  const { s, r, clip } = await l5InsideFocus(page, step, [id, L5_IN_SWITCH], `({ n: ${N(id)}, btn: P.center(${JSON.stringify(sel)}) })`, { pad: 80, minW: 900, minH: 500, vw });
  await page.click(r.btn.x, r.btn.y);
  const pop = await page.call('waitOverlay', 'listbox|option', 5000);
  if (!pop) throw new Error(`点「名称」下拉框后没有列表：` + JSON.stringify(await page.call('overlays')));
  await sleep(400);
  const opt = await rects(page, `(() => { const P = window.__shot; const el = [...document.querySelectorAll('[role=option]')].find((e) => e.getBoundingClientRect().height > 0 && e.innerText.trim() === ${JSON.stringify(widgetText)}); if (!el) return null; const lb = el.closest('[role=listbox]') || el.parentElement; return { c: P.center(el), r: P.rect(el), list: P.rect(lb), items: [...lb.querySelectorAll('[role=option]')].map((e) => ({ t: e.innerText.trim(), r: P.rect(e) })) }; })()`);
  if (!opt) throw new Error(`下拉里没有「${widgetText}」：` + JSON.stringify(await page.evaluate(`[...document.querySelectorAll('[role=option]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.innerText.trim())`)));
  await page.mouse('mouseMoved', opt.c.x, opt.c.y); await sleep(400);
  let png = null;
  if (hoverShot) png = await shot(page, insideClip({ right: null }, union(r.n, opt.list), { pad: 60, minW: 900, minH: 500, vw }), hoverShot, [{ kind: 'box', x: opt.r.x - 3, y: opt.r.y - 3, w: opt.r.w + 6, h: opt.r.h + 6, color: C.amber }]);
  await page.click(opt.c.x, opt.c.y); await sleep(600);
  await page.mouse('mouseMoved', r.n.x + r.n.w / 2, r.n.y - 15); await sleep(500);
  const value = await page.evaluate(`app.extensionManager.workflow.activeSubgraph._nodes.find((n) => String(n.id) === '${id}').widgets.find((w) => w.name === 'name')?.value`);
  if (value !== widgetText) throw new Error(`选完之后「名称」是「${value}」，不是「${widgetText}」`);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('选完之后下拉没关：' + JSON.stringify(left));
  await blurWidget(page);
  console.log(`\n  「名称」选成 ${value}（列表 ${opt.items.map((i) => i.t).join(' / ')}）`);
  return { value, png, clip };
}
/** 整幅画布（04-01）：固定第 4 步滚轮之后的视图 L5_VIEW（56%），裁剪从左侧栏右缘 / 标签栏下缘起到最右 / 最下面的节点再留 60 */
async function l5Canvas(page, step, rectExpr, { vw = VP, view = L5_VIEW } = {}) {
  await l5View(page, step, null, { vw, view });
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return P.rectOf(b); })()`);
  const clip = { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(vw[0], Math.ceil(all.x + all.w + 60)) - CANVAS_MIN.x, height: Math.min(vw[1], Math.max(Math.ceil(all.y + all.h + 60), CANVAS_MIN.y + 700)) - CANVAS_MIN.y };
  return { all, scale: await page.evaluate(`app.canvas.ds.scale`), ...(rectExpr ? await rects(page, rectExpr) : {}), clip };
}
const l5Pos = (key) => L5_NEW.find((n) => n.key === key).pos;
/** 第 48 步：鼠标放到 图像对比 的图上（脸的位置）左右挪一挪，竖线跟到鼠标下；截近景 */
async function compareHoverL5(page, id) {
  // 不重新载入工作流（载入会丢掉刚出的图）：只把 图像对比 摆到视口中间放大到 100%
  await centerOnG(page, [L5_ID.compare], { scale: 1, vw: VP, shift: [0, 0] });
  await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(L5_ID.compare)}, img: P.domRect('[data-node-id="${L5_ID.compare}"] img'), canvas: P.domRect('[data-node-id="${L5_ID.compare}"] canvas') })`);
  const box = r.img?.w ? r.img : r.canvas;
  if (!box?.w) throw new Error('图像对比 里没有图（要先运行一次）');
  await page.mouse('mouseMoved', box.x + box.w * 0.55, box.y + box.h * 0.3); await sleep(300);
  await page.mouse('mouseMoved', box.x + box.w * 0.48, box.y + box.h * 0.32); await sleep(400);
  await page.mouse('mouseMoved', box.x + box.w * 0.5, box.y + box.h * 0.3); await sleep(600);
  await page.call('nextFrame');
  return shot(page, l4lCrop(r.n, { pad: 60, minW: 900, minH: 500 }, VP), id, [pin(box.x + box.w / 2 + 60, box.y + box.h * 0.3 - 24, '①', C.amber)]);
}
// ---- 真出图（04-01）：产物 output/Anima/L5_*.png，整批跑完再删 ----
const l5Products = [];
const l5Deferred = [];
const L5_FRONT_DIR = join(ROOT, 'figures-out', 'l5-front');
const L5_REFS = { cannyResult: join(ROOT, 'figures-out', 'l5b', 'l5b-canny-result_00002_.png'), cannyControl: join(ROOT, 'figures-out', 'l5b', 'l5b-canny-control_00002_.png'), depthResult: join(ROOT, 'figures-out', 'coldrun', 'l5xx', 'probe30', 'depth-result_00001_.png'), depthControl: join(ROOT, 'figures-out', 'coldrun', 'l5xx', 'probe30', 'depth-control_00001_.png') };
/** 摆好某一步的 L5（l5Stage(step)），点 Run 栏「运行」，等到 progressNode 在跑（进度 ≥ minProgress）时截一张（progressId）；fast 为真时不等进度（几秒就跑完的那张：点完立刻截，记下 × 抓没抓到红的）。
 *  跑完核产物、逐字节比参照（expect(api, extra, check)），产物另存 figures-out/l5-front/<tag>/（PNG 加嵌的 api / workflow JSON，不入库、不进 MAP，只给票 32 对照）。
 *  free 为真时出图前 POST /free 清缓存；after({ page, entry, outs, extra, api, check, secs }) 在产物删掉之前再截一张 / 拼图 / 存结果图，返回的对象并进 extra */
async function l5RunShot(page, id, step, { progressNode = `${L5_SG_ID}:${L5_IN_KS}`, minProgress = 0.4, progressId = id, extraIds = [], free = false, fast = false, tag = null, expect = null, after = null, vw = VP, view = L5_VIEW } = {}) {
  await assertQueueEmpty({ free: free || process.env.L5_FREE === '1' });
  await stage(page, l5Stage(step), l5Tab);
  await setView(page, view);
  await page.call('nextFrame');
  await blurWidget(page);
  await settle(page, vw[0] - 150, vw[1] - 80);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  const t0 = Date.now();
  let st = { p: 0, n: null };
  if (!fast) {
    while (Date.now() - t0 < 600000) { st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`)); if (st.p >= minProgress && st.n === String(progressNode)) break; await sleep(120); }
    if (st.n !== String(progressNode)) throw new Error(`没等到节点 ${progressNode} 的进度条（最后是 ${JSON.stringify(st)}）`);
  }
  const counterText = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' ') || ''`);
  if (!fast && !/^1 个活动任务/.test(counterText)) throw new Error(`Run 栏没显示「1 个活动任务」：「${counterText}」`);
  if (fast) await page.evaluate(`(() => { document.querySelectorAll('.p-toast').forEach((e) => e.remove()); return true; })()`);
  else await hideOverlays(page, 1500);
  await page.call('nextFrame');
  const ui = await rects(page, `(() => { const P = window.__shot; const cancel = document.querySelector('button[aria-label="取消当前任务"]'); return { cancel: P.rect(cancel), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), counterText: document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' '), nodes: [${[...new Set([L5_SG_ID, ...extraIds])].join(', ')}].map((i) => P.nodeRect(i)), cls: document.querySelector('[data-node-id="${L5_SG_ID}"]')?.className ?? '', frame: getComputedStyle(document.querySelector('[data-node-id="${L5_SG_ID}"]')).outlineStyle + ' ' + getComputedStyle(document.querySelector('[data-node-id="${L5_SG_ID}"]')).boxShadow.slice(0, 80), bars: [...document.querySelectorAll('[data-node-id] [class*=progress], [data-node-id] [role=progressbar]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.closest('[data-node-id]')?.getAttribute('data-node-id')), p: window.__shotProgress, n: window.__shotProgressNode, cancelOpacity: cancel ? getComputedStyle(cancel).opacity : null, cancelDisabled: cancel?.disabled }; })()`);
  const red = ui.cancelOpacity === '1' && ui.cancelDisabled === false;
  console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${ui.counterText}」，取消按钮 opacity ${ui.cancelOpacity}${fast ? (red ? '（× 红抓到了）' : '（× 已经变回灰色，没抓到红的瞬间）') : ''}；Anima T2T 的 class ${String(ui.cls).slice(0, 120)}、outline/box-shadow ${ui.frame}；DOM 进度条 ${JSON.stringify(ui.bars)}`);
  if (!fast && !red) throw new Error('运行中的样子不对（要「1 个活动任务」、× 是红的）：' + JSON.stringify({ counterText: ui.counterText, cancelOpacity: ui.cancelOpacity }));
  const clip = { x: CANVAS_MIN.x, y: 0, width: vw[0] - CANVAS_MIN.x, height: Math.min(vw[1], Math.ceil(Math.max(...ui.nodes.filter(Boolean).map((n) => n.y + n.h)) + 50)) };
  const png = await shot(page, clip, progressId, [
    { kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber },
    { kind: 'box', x: ui.nodes[0].x - 3, y: ui.nodes[0].y - 3, w: ui.nodes[0].w + 6, h: ui.nodes[0].h + 6, color: C.green },
  ]);
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const outs = outputFiles(entry);
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n  出图：${outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${secs} s）`);
  const extra = {};
  // prompt 以 history 里提交的那份为准（全缓存的那次没有新产物，PNG 里嵌的是上一次的）
  let api = Array.isArray(entry.prompt) ? entry.prompt[2] : null;
  for (const f of outs) {
    if (/^ComfyUI_temp_|^comfy\.compare\./.test(f.filename)) { console.log(`\n  ${f.filename} 是预览 / 图像对比 的临时文件，不算产物`); continue; }
    if (f.subfolder.replace(/\\/g, '/') !== 'Anima' || !/^(L5_[A-Za-z]+|T2T)_\d+_\.png$/.test(f.filename)) throw new Error(`产物不在 output/Anima/L5_*.png：${f.subfolder}/${f.filename}`);
    const local = join(OUTPUT_DIR, 'Anima', f.filename);
    if (!existsSync(local)) { console.log(`\n  ${f.filename} 是缓存命中的输出节点列出来的，没有新文件`); continue; }
    const buf = readFileSync(local);
    const texts = pngTexts(buf);
    if (texts.prompt) { const p = JSON.parse(texts.prompt); if (!api || Object.keys(p).length > Object.keys(api).length) api = p; }
    if (tag) {
      const dir = join(L5_FRONT_DIR, tag);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, f.filename), buf);
      if (texts.prompt) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.api.json')), texts.prompt);
      if (texts.workflow) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.workflow.json')), texts.workflow);
    }
    extra[f.filename] = { buf, size: pngSize(buf), file: f, texts };
    l5Deferred.push(local);
    l5Products.push(`Anima/${f.filename}`);
  }
  if (tag) console.log(`\n  产物已存 figures-out/l5-front/${tag}/（${Object.keys(extra).join(', ')}）`);
  const check = (re, ref) => {
    const hit = Object.entries(extra).find(([name]) => re.test(name));
    if (!hit) throw new Error(`${id}：产物里没有匹配 ${re} 的文件：${JSON.stringify(Object.keys(extra))}`);
    if (ref) { const c = samePixels(ref, join(OUTPUT_DIR, 'Anima', hit[0])); if (c !== true) throw new Error(`${id} 的产物 ${hit[0]} 和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${c}）`); console.log(`\n  ${hit[0]}（${hit[1].size.width}×${hit[1].size.height}）与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`); }
    return hit[1];
  };
  if (expect) { const bad = expect(api, extra, check); if (bad.length) throw new Error(`${id} 的 prompt 不对：${bad.join('；')}`); console.log(`\n  prompt 核过`); }
  const more = after ? await after({ page, entry, outs, extra, api, check, secs }) : {};
  return { png, extra: more || {}, file: outs.map((f) => `${f.subfolder}/${f.filename}`).join(', '), compare: true, red };
}
/** 在第 step 步的工作流上加一个临时的 保存图像（节点 99，前缀 prefix）接到 fromId 的第 fromSlot 个输出上，点「运行」（其余节点走缓存，几秒），拿产物；
 *  存成 figures-out/<outId>/（嵌的 prompt 是这次的、workflow 另存第 step 步干净的那份），产物和别的真出图一起删 */
async function saveViaTempL5(page, step, fromId, fromSlot, prefix, outId) {
  const wf = l5Stage(step);
  const tmpId = 99, linkId = 120;
  wf.nodes.push({ id: tmpId, type: 'SaveImage', pos: [2400, 380], size: [270, 58], flags: {}, mode: 0, inputs: [{ localized_name: '图片', name: 'images', type: 'IMAGE', link: linkId }, { localized_name: '文件名前缀', name: 'filename_prefix', type: 'STRING', widget: { name: 'filename_prefix' }, link: null }], outputs: [{ localized_name: 'images', name: 'images', type: 'IMAGE', links: null }], properties: {}, widgets_values: [prefix] });
  wf.links.push([linkId, fromId, fromSlot, tmpId, 0, 'IMAGE']);
  wf.last_node_id = tmpId; wf.last_link_id = linkId;
  await stage(page, wf, l5Tab);
  await setView(page, L5_VIEW);
  await settle(page, VP[0] - 150, VP[1] - 80);
  const run = await clickRun(page);
  const entry = await waitHistory(run.before, 5 * 60 * 1000);
  const re = new RegExp(`^${prefix.split('/').pop()}_\\d+_\\.png$`);
  const outs = outputFiles(entry).filter((f) => f.subfolder.replace(/\\/g, '/') === 'Anima' && re.test(f.filename));
  if (outs.length !== 1) throw new Error(`临时 保存图像（${prefix}）应该出一张，history 里是 ${JSON.stringify(outs.map((f) => f.filename))}`);
  const local = join(OUTPUT_DIR, 'Anima', outs[0].filename);
  const buf = readFileSync(local);
  const texts = pngTexts(buf);
  l5Deferred.push(local); l5Products.push(`Anima/${outs[0].filename}`);
  // 和别的结果图一样登记进 figures-out/<outId>/，workflow.json 换成第 step 步干净的那份（不带临时的 保存图像）
  saveResult(outId, buf, { prompt: texts.prompt, workflow: JSON.stringify(l5Stage(step)) });
  console.log(`\n  ${outs[0].filename}（${pngSize(buf).width}×${pngSize(buf).height}）已存 figures-out/${outId}/（嵌的 prompt 是带临时 保存图像 的那次；workflow.json 是第 ${step} 步干净的那份）`);
  return { buf, texts, file: outs[0].filename, local };
}
/** 三张缩到 edge 并排，每格左上角写标签（照 figures.py fig_l5 的 ImageGrid 样式：白字黑边、格子间 gap），给 l5-strength 这种「三格拼的」图 */
async function gridLabeled(bufs, labels, { edge = 512, gap = 4 } = {}) {
  // 这台 WSL 没有 fontconfig 配置：librsvg 画 SVG 里的字会变成方块（Fontconfig error），指一份带 Windows 字体目录的配置
  const fc = join(ROOT, 'figures-out', 'coldrun', 'l5xx', 'fonts.conf');
  if (!process.env.FONTCONFIG_FILE) {
    if (existsSync(fc)) process.env.FONTCONFIG_FILE = fc;
    else console.warn(`\n  （没有 ${fc.replace(ROOT + '/', '')}（机器相关、不入库）：librsvg 画 SVG 里的字会变成方块）`);
  }
  const { default: sharp } = await import('sharp');
  const cells = await Promise.all(bufs.map(async (buf, i) => {
    const img = await sharp(buf).resize({ width: edge, height: edge, fit: 'fill' }).png().toBuffer();
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${edge}" height="${edge}"><style>text { font: 24px 'DejaVu Sans', Arial, sans-serif; fill: #fff; stroke: #000; stroke-width: 3px; paint-order: stroke; }</style><text x="6" y="28">${labels[i]}</text></svg>`);
    return sharp(img).composite([{ input: svg, left: 0, top: 0 }]).png().toBuffer();
  }));
  return stitchH(cells, gap);
}
/** l5-strength 的拼图（l5-running-scan 的 after 钩子和 l5-strength 条目共用）：学习者扫描出的三张（0.8 / 1.0 / 1.2）各缩 512 并排，存 figures-out/l5-strength-scan/
 *  （嵌 1.0 那张的 prompt / workflow，替换页尾 11-28 的旧版）。items：三张 PNG 的路径（同目录要有 .api.json / .workflow.json）或 [{ buf, texts }] */
async function l5StrengthGrid(items) {
  const bufs = items.map((it) => (typeof it === 'string' ? readFileSync(it) : it.buf));
  const mid = items[1];
  const texts = typeof mid === 'string' ? { prompt: readFileSync(mid.replace(/\.png$/, '.api.json'), 'utf8'), workflow: readFileSync(mid.replace(/\.png$/, '.workflow.json'), 'utf8') } : mid.texts;
  const grid = await gridLabeled(bufs, ['strength 0.8', 'strength 1.0', 'strength 1.2']);
  saveResult('l5-strength-scan', grid, texts);
  console.log(`\n  l5-strength：三张 ${bufs.map((x) => { const s = pngSize(x); return `${s.width}×${s.height}`; }).join('，')} 各缩到 512 并排 ${pngSize(grid).width}×${pngSize(grid).height}（替换页尾 11-28 的旧版）`);
  return grid;
}
// ---- 实验记录本（04-01 的四张是逐张累积的：先补上 03-04 的 3 + 3 + 基线和 03-05 的 4 + 1 + 基线，再「生成扫描」三行 strength、结论、第二次三行、今日基线）----
const LAB_FILE_L5_STRENGTH = 'Anima/L5_strength', LAB_FILE_L5_ROWS = 'Anima/L5_canny ~ L5_strength';
const LAB_VALUES_L5_STRENGTH = '0.8\n1.0\n1.2';
const LAB_VALUES_L5_ROWS = 'Canny 0.17 / 0.45 取反 · any 1.0\nDA3 v2_style · depth-1 1.0\nstrength 0.8 / 1.0 / 1.2';
const LAB_RESULTS_L5 = ['松', '贴', '线稿感'];
const LAB_RESULTS_L5_ROWS = ['Canny 最贴线，发丝和裙褶都照着线长', '深度只管体块，头发和花没有硬边，更自由', '起点选 1.0：0.8 略松，1.2 边硬带线稿感'];
async function labL5(page, upto) {
  await openSite(page);
  await labL4L(page, 76);
  const st0 = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length })`);
  if (st0.rows !== 11 || st0.baselines !== 2) throw new Error(`补完前两课记录本应该是 11 行 + 2 条基线：${JSON.stringify(st0)}`);
  const fill = async (row, { purpose, res, file, conclusion }) => {
    const tr = `.lab-table tbody tr:nth-child(${row})`;
    await typeInto(page, `${tr} input[aria-label="目的"]`, purpose);
    await typeInto(page, `${tr} input[aria-label="分辨率"]`, res);
    await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, file);
    if (conclusion != null) await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, conclusion);
  };
  await labScan(page, 'other', LAB_VALUES_L5_STRENGTH);
  for (let i = 0; i < 3; i++) await fill(12 + i, { purpose: 'LLLite 强度', res: '1024', file: LAB_FILE_L5_STRENGTH, conclusion: upto >= 80 ? LAB_RESULTS_L5[i] : null });
  if (upto >= 83) {
    await labScan(page, 'other', LAB_VALUES_L5_ROWS);
    for (let i = 0; i < 3; i++) await fill(15 + i, { purpose: '结构控制', res: '1024', file: LAB_FILE_L5_ROWS, conclusion: LAB_RESULTS_L5_ROWS[i] });
  }
  if (upto >= 84) {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(3)';
    for (const [label, v] of [['模型 / LoRA', 'base-v1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', 'LLLite any-test-like-v2 1.0，控制图 Canny 0.17 / 0.45 取反；深度 depth-1 1.0（Depth Anything 3 v2_style）']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  await page.evaluate(`document.activeElement?.blur?.(); true`);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' '), last: [...document.querySelectorAll('.lab-table tbody tr')].slice(11).map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')), baselines2: [...document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr')].map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')) })`);
  const wantRows = upto >= 83 ? 17 : 14, wantBaselines = upto >= 84 ? 3 : 2;
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}\n  新六行：${st.last.join('\n          ')}\n  今日基线：${st.baselines2.at(-1)}`);
  if (st.rows !== wantRows || st.baselines !== wantBaselines) throw new Error(`实验记录本的行数不对（${st.rows} 行、${st.baselines} 条基线，应 ${wantRows} / ${wantBaselines}）`);
  if (upto >= 84 && st.findings.some((f) => /error|warn/.test(f))) throw new Error(`实验记录本写完今日基线还有提醒：${st.findings.join(' | ')}`);
  if (upto >= 80 && upto < 83 && st.findings.some((f) => /error|warn/.test(f) && !/今日基线/.test(f))) throw new Error(`实验记录本写完结论还有提醒：${st.findings.join(' | ')}`);
  return st;
}
/** 第 69–71 步：在 分辨率选择器 下面加一个 浮点数（真实搜索框）、值 填 value（真实输入）；近景：新节点（值 一栏框出）和前面已加的 浮点数 */
async function floatValueShotL5(page, id, step, key, value, prevKeys) {
  const prev = prevKeys.map((k) => L5_ID[k]);
  const a = await addNodeL5(page, step, 'PrimitiveFloat', l5Pos(key), { around: [L5_RS_ID, ...prev] });
  if (a.fin.value.value !== 0) throw new Error(`刚加的 浮点数 默认值不是 0：${JSON.stringify(a.fin.value)}`);
  await typeWidget(page, a.id, 'value', value, { expect: Number(value) });
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error(`填完 浮点数 的值后还有弹层：${JSON.stringify(left)}`);
  const r = await rects(page, `({ n: ${N(a.id)}, rs: ${N(L5_RS_ID)}, w: ${W(a.id, 'value')}, out: ${S(`${a.id}-out-0`)}, prev: ${l5Nodes(prev)}, shown: document.querySelector('[data-node-id="${a.id}"] [data-widget-name="value"] input')?.value })`);
  if (r.shown !== value) throw new Error(`浮点数 的值一栏显示 ${r.shown}，不是 ${value}`);
  console.log(`\n  浮点数（${a.id}）：值 框里 ${r.shown}（模型 ${JSON.stringify(a.fin.value.value)} → ${value}）`);
  return shot(page, l4lCrop(union({ x: r.rs.x - 10, y: r.rs.y - 10, w: r.rs.w + 10, h: 60 }, r.n, ...r.prev), { pad: 70, minW: 1000, minH: 600 }, VP), id, [...rowPin(r.w, '①', C.green), dotPin(r.out, '②', C.blue)]);
}
/** 第 73–75 步：摆好第 step - 1 步，三个 浮点数 和 创建列表 摆进视口，把 from 的输出圆点拖到 创建列表 第 slot 个口上（真实拖动），核口数变成 wantSlots（接满才多一个）；近景 ① 来源圆点、② 接上的口、③ 下面空着的口 */
async function listLinkShotL5(page, id, step, from, slot, wantSlots) {
  const ids = [L5_ID.list, L5_ID.float08, L5_ID.float10, L5_ID.float12];
  await l5View(page, step - 1, ids, { scale: 1, shift: [0, 0] });
  const expr = `({ n: ${N(L5_ID.list)}, f: ${l5Nodes([L5_ID.float08, L5_ID.float10, L5_ID.float12])}, in: [${[0, 1, 2, 3].map((k) => S(`${L5_ID.list}-in-${k}`)).join(', ')}], out: ${S(`${L5_ID.list}-out-0`)}, from: ${S(`${from}-out-0`)}, fromN: ${N(from)} })`;
  await dragLinkG(page, `${from}-out-0`, `${L5_ID.list}-in-${slot}`);
  const slots = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${L5_ID.list}').inputs.length`);
  if (slots !== wantSlots) throw new Error(`接上第 ${slot + 1} 个口之后 创建列表 有 ${slots} 个口，不是 ${wantSlots}`);
  await page.parkMouse(VP[0] - 150, VP[1] - 80); await page.call('nextFrame');
  const r = await rects(page, expr);
  const col = (await page.call('slotColor', `${from}-out-0`)) || C.blue;
  const pins = [dotPin(r.from, '①', col), dotPin(r.in[slot], '②', col, 'left')];
  if (r.in[slot + 1]) pins.push(pinNear(r.in[slot + 1], 14, '③', C.amber, 'left'));
  console.log(`\n  浮点数 ${from} → 创建列表 第 ${slot + 1} 个口：现在 ${slots} 个口`);
  return shot(page, l4lCrop(union(r.n, ...r.f), { pad: 80, minW: 1000, minH: 600 }, VP), id, pins);
}
/** 按图坐标候选（从上到下）找一个屏幕上的空白画布点（不在节点 / 按钮 / 弹层上，不在小地图 / 底栏上），都没有就报错 */
async function settleBlankPoint(page, cands, vw = VP) {
  for (const { g } of cands) {
    const p = await page.call('toScreen', g[0], g[1]);
    if (p.x < 70 || p.y < 60 || p.x > vw[0] - 20 || p.y > 930) continue;
    const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(p.x)}, ${Math.round(p.y)}); return el ? el.tagName + (el.closest('[data-node-id]') ? ' node' : '') + (el.closest('button, [role=dialog], .litegraph-minimap') ? ' control' : '') : 'none'; })()`);
    if (hit === 'CANVAS') return p;
    console.log(`\n  候选松手点 (${g.join(', ')}) → (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) ${hit}`);
  }
  throw new Error('找不到能松手的空白画布点');
}

// ---------- 04-02 步骤图的辅助函数（上面的 l6-* 条目引用；各步的工作流状态在 l6-stage.mjs） ----------
/** 走真实路径的几张（侧栏「工作流」点 L5、右键「另存为」L6）：学习者 04-01 第 84 步存下的 L5-built-r4.json 放进服务端 workflows/（learners 的 L6.json 是第 3 步另存出来的），
 *  拍完连另存出来的 L6.json 一起删（照 31 的 installL5）。文件名已在且 sha256 相同就当是自己的（prepare34.sh 放的），不同就报错不覆盖 */
const L5_BUILT = join(ROOT, 'figures-out', 'coldrun', 'l5xx', 'baseline', 'L5-built-r4.json');
const L5_BUILT_SHA = 'c128bb7400b17507bd82f45954466ee190dc7551de710ecc6c1988207f768a29';
const L6_SERVER_FILES = ['L5.json', 'L6.json'];
const L0_SRC = join(ROOT, 'figures-out', 'l0-prompt-tags', 'l0-prompt-tags_00003_.png');
const L6XX_DIR = join(ROOT, 'figures-out', 'coldrun', 'l6xx');
const L6_SIDECAR = join(L6XX_DIR, 'sidecar-34.json');
/** 进子图时前端「适应视图」给的视图（l6-subgraph-inside 真点「进入子图」量出来的，见该条目的日志） */
const L6_IN_VIEW = { scale: 0.558, offset: [368.3, 442.6] };
/** 底图：学习者 04-01 复制进 input/ 的那张（03-01「接上图生图」那一节）；不在了就从 figures-out/l0-prompt-tags/ 复制一份（收场 restore34.sh 删） */
async function ensureL6Inputs() {
  const dst = join(INPUT_DIR, 'L0_00001_.png');
  if (existsSync(dst)) return;
  copyFileSync(L0_SRC, dst);
  console.log(`\n  （input/ 里没有 L0_00001_.png，从 ${L0_SRC.replace(ROOT + '/', '')} 复制了一份，收场时删）`);
}
async function installL6() {
  const before = await listWorkflows();
  const clash = ['L6.json', 'T2T.json', 'L4.json', 'L4_2048.json', 'L1.json', 'L1_subgraph.json', 'L2.json', 'L2_label.json', 'L3.json', 'L3_lora.json'].filter((f) => before.includes(f));
  if (clash.length) throw new Error(`workflows/ 里已经有 ${clash.join('、')}，不覆盖用户的文件`);
  const sha = sha256Sync(L5_BUILT);
  if (sha !== L5_BUILT_SHA) throw new Error(`${L5_BUILT.replace(ROOT + '/', '')} 的 sha256 是 ${sha}，不是 c128bb74…`);
  workflowsBaseline = before;
  mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
  const dst = join(USER_DIR, 'workflows', 'L5.json');
  if (existsSync(dst)) { const got = sha256Sync(dst); if (got !== L5_BUILT_SHA) throw new Error(`workflows/L5.json 已在且 sha256 是 ${got}，不是 c128bb74…，不覆盖`); }
  else copyFileSync(L5_BUILT, dst);
  await ensureL6Inputs();
}
async function removeL6() {
  for (const f of L6_SERVER_FILES) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline.filter((f) => f !== 'L5.json'))) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}
const l6Tab = 'L6';
const l6Nodes = (ids) => `[${ids.map((i) => N(i)).join(', ')}]`;
/** 第 1 步：点侧栏「工作流」，再点列表里的 L5（15 个节点、04-01 存下时的视图 56%），面板留着不收，右侧面板也开着 */
async function openL5PanelL6(page) {
  await hideOverlays(page);
  await page.call('rightPanel', true);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'L5', 15);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow('L5'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, sg: ${N(L6_SG_ID)}, load: ${N(LOAD_ID)}, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, zoom: P.textRect(/^\\d+%$/), ov: P.overlays().map((o) => o.text.slice(0, 30)) }; })()`);
  if (!/L5\.json$/.test(r.active || '') || r.nodes !== 15 || !r.row || !r.panel?.w || r.ov.length) throw new Error(`点列表里的 L5 后画布不是上一课存的 15 个节点：${JSON.stringify({ active: r.active, nodes: r.nodes, ov: r.ov })}`);
  if (Math.abs(r.ds.scale - L6_VIEW.scale) > 0.01 || Math.abs(r.ds.offset[0] - L6_VIEW.offset[0]) > 2 || Math.abs(r.ds.offset[1] - L6_VIEW.offset[1]) > 2) throw new Error(`打开 L5 时的视图是 ${JSON.stringify(r.ds)}，不是存下时的 ${JSON.stringify(L6_VIEW)}`);
  return r;
}
/** 第 2 步：点「工作流」面板右上角的 ×（真实点击），核列表没了、节点整个露出来 */
async function l6PanelClosed(page) {
  await closeSidebarPanel(page);
  await page.parkMouse(1500, 950); await sleep(400);
  await hideOverlays(page);
  const s = await rects(page, `({ panel: P.domRect('[data-testid=workflows-sidebar]'), sg: ${N(L6_SG_ID)}, load: ${N(LOAD_ID)}, save: ${N(L6_SAVE_ID)}, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 30)) })`);
  if (s.panel || s.nodes !== 15 || s.load.x < 56) throw new Error('点 × 收面板之后不对：' + JSON.stringify(s));
  return s;
}
/** 第 3 步：在 L5 的标签页上点右键「另存为」、输 L6 回车（真实的另存为，写 workflows/L6.json，after 钩子删）。面板开着就收掉 */
async function l6SavedAs(page) {
  await saveAsTab(page, 'L5', 'L6');
  if (await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`)) await closeSidebarPanel(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 900);
  const r = await rects(page, `({ tabs: P.tabs(), t5: P.tabRect('L5'), t6: P.tabRect('L6'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
  if (!/L6\.json$/.test(r.active || '') || r.nodes !== 15 || !r.t5 || !r.t6 || r.panel?.w || r.ov.length) throw new Error('另存为 L6 之后的状态不对：' + JSON.stringify(r));
  const wf = await listWorkflows();
  if (!wf.includes('L6.json') || !wf.includes('L5.json')) throw new Error('另存为后服务端 workflows/ 里没有 L5.json / L6.json：' + JSON.stringify(wf));
  return r;
}
/** 第 1–3 步真实做一遍。stop：做到第几步就停（1 打开 L5、2 收面板、3 另存为） */
async function l6Steps1to3(page, stop = 3) {
  const open = await openL5PanelL6(page);
  if (stop === 1) return { open };
  const s2 = await l6PanelClosed(page);
  if (stop === 2) return { open, s2 };
  const saved = await l6SavedAs(page);
  return { open, s2, saved };
}
/** 框选（Ctrl + 左键在空白处拖；03-03 / 33 核的：不带 Ctrl 是挪画布）：核起点是空白画布、松手后选中的正是 expectIds、视图没动、右侧面板写着「选中了 N 个节点」 */
async function boxSelectL6(page, from, to, expectIds) {
  const hit = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(from.x)}, ${Math.round(from.y)}); return el ? el.tagName + (el.closest('[data-node-id], button, [role=dialog]') ? ' control' : '') : 'none'; })()`);
  if (!/^CANVAS$/.test(hit)) throw new Error(`框选起点 (${from.x}, ${from.y}) 不是空白画布：${hit}`);
  const before = await rects(page, `({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], sel: P.selectedIds() })`);
  await page.dragCtrl(from, to);
  await sleep(700);
  await page.parkMouse(1500, 990); await page.call('nextFrame');
  const after = await rects(page, `({ scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset], sel: P.selectedIds(), tb: P.domRect('[data-testid=selection-toolbox]'), title: P.textRect(/选中了 \\d+ 个节点/), nodes: app.graph._nodes.length })`);
  const got = [...after.sel].sort((a, b) => Number(a) - Number(b)), want = [...expectIds].sort((a, b) => Number(a) - Number(b)).map(String);
  if (JSON.stringify(got) !== JSON.stringify(want) || Math.abs(after.scale - before.scale) > 0.001 || Math.abs(after.offset[0] - before.offset[0]) > 1 || Math.abs(after.offset[1] - before.offset[1]) > 1) throw new Error(`框选 (${from.x},${from.y})→(${to.x},${to.y}) 之后选中的是 ${JSON.stringify(got)}（应 ${JSON.stringify(want)}），视图 ${JSON.stringify(before)} → ${JSON.stringify({ scale: after.scale, offset: after.offset })}`);
  if (after.tb && after.nodes === 15) console.log(`\n  框选 (${from.x}, ${from.y})→(${to.x}, ${to.y})：选中 ${got.join(',')}，选区工具栏 (${after.tb.x.toFixed(0)}, ${after.tb.y.toFixed(0)})，右侧面板「${after.title?.text}」`);
  return { before, after, got };
}
/** 按 Delete 删掉选中的节点（真按键），核剩下的节点、画布没有平移 */
async function deleteSelectionL6(page, expectIds) {
  await page.key('Delete'); await sleep(900);
  await page.parkMouse(1500, 990); await page.call('nextFrame');
  const r = await rects(page, `({ ids: app.graph._nodes.map((n) => String(n.id)).sort((a, b) => Number(a) - Number(b)), sel: P.selectedIds(), links: app.graph.links.size, ov: P.overlays().map((o) => o.text.slice(0, 30)), tb: !!document.querySelector('[data-testid=selection-toolbox]') })`);
  const want = [...expectIds].sort((a, b) => Number(a) - Number(b)).map(String);
  if (JSON.stringify(r.ids) !== JSON.stringify(want) || r.sel.length || r.ov.length || r.tb) throw new Error(`按 Delete 之后画布上是 ${r.ids.join(',')}（应 ${want.join(',')}），选中 ${JSON.stringify(r.sel)}，弹层 ${JSON.stringify(r.ov)}`);
  console.log(`\n  Delete：画布上剩 ${r.ids.join(', ')}，连线 ${r.links}`);
  return r;
}
/** 子图里的量测（04-01 的 L5_INSIDE 加上 空Latent图像 / K采样器 latent 的来源）：缩放 / 偏移、输入括号每一行的名字和屏幕位置、灰点、从括号出来的内层线、几个要碰的内层节点和圆点、面包屑、弹层 */
const L6_INSIDE = `JSON.stringify((() => { const P = window.__shot; const ws = app.extensionManager.workflow; const sg = ws.activeSubgraph; if (!sg) return null; const inn = sg.inputNode; const ds = app.canvas.ds; const r = app.canvas.canvas.getBoundingClientRect(); const toS = (p) => ({ x: r.left + (p[0] + ds.offset[0]) * ds.scale, y: r.top + (p[1] + ds.offset[1]) * ds.scale }); const p = (s) => s._pos || s.pos; const byId = (id) => sg._nodes.find((n) => String(n.id) === String(id)); const fromOf = (id, k) => { const l = byId(id)?.inputs[k].link; return l == null ? null : String(sg.links.get(l).origin_id) + '.' + sg.links.get(l).origin_slot; }; return { isSub: ws.isSubgraphActive, name: sg.name, scale: ds.scale, offset: [...ds.offset], inSlots: inn.slots.map((s) => ({ name: s.name, screen: toS(p(s)) })), inEmpty: inn.emptySlot ? { screen: toS(p(inn.emptySlot)), pos: [...p(inn.emptySlot)] } : null, inputs: sg.inputs.map((i) => i.name), fromIn: [...sg.links.values()].filter((l) => String(l.origin_id) === '-10').map((l) => l.origin_slot + '>' + l.target_id + '.' + l.target_slot).sort(), innerLinks: sg.links.size, nodesN: sg._nodes.length, right: P.t2tPanelRect(), crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width, crumb: P.domRect('[data-testid=subgraph-breadcrumb-item-root]'), crumbText: (document.querySelector('[data-testid=subgraph-breadcrumb]')?.innerText || '').replace(/\\s+/g, ' '), sel: P.selectedIds(), ov: P.overlays().map((o) => o.text.slice(0, 30)), ks: P.nodeRect(31), ksTitle: P.titleRect(31), ksPos: byId(31)?.pos.map(Math.round), sw: P.nodeRect(36), apply: P.nodeRect(49), patch: P.nodeRect(50), patchTitle: P.titleRect(50), empty: P.nodeRect(30), applyPos: byId(49)?.pos.map(Math.round), patchPos: byId(50)?.pos.map(Math.round), patchName: byId(50)?.widgets.find((w) => w.name === 'name')?.value ?? null, applyIn: [0, 1, 2, 3, 4].map((k) => P.slotRect(49, '49-in-' + k)), applyOut: P.slotRect(49, '49-out-0'), swOut: P.slotRect(36, '36-out-0'), patchOut: P.slotRect(50, '50-out-0'), ksIn: [0, 1, 2, 3].map((k) => P.slotRect(31, '31-in-' + k)), emptyOut: P.slotRect(30, '30-out-0'), emptyOutLinks: (byId(30)?.outputs[0].links || []).length, ksModelFrom: fromOf(31, 0), ksLatentFrom: fromOf(31, 3), applyModelFrom: fromOf(49, 0), applyPatchFrom: fromOf(49, 1), applyImageFrom: fromOf(49, 2), applyMaskFrom: fromOf(49, 3) }; })())`;
const l6Inside = async (page) => JSON.parse(await page.evaluate(L6_INSIDE));
/** 摆好第 step 步，视图用 view（默认 L6_VIEW：L5 存下时的 56%）；ids 给了就改成把它们摆进视口（scale 默认放得下就 1） */
async function l6View(page, step, ids = null, { scale = null, vw = VP, shift = [0, 0], view = L6_VIEW, panel = false } = {}) {
  await ensureL6Inputs();
  await stage(page, l6Stage(step), l6Tab, { panel });
  if (ids) { const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw)); await centerOnG(page, ids, { scale: s, vw, shift }); }
  else if (view) await setView(page, view);
  await blurWidget(page);
  // 在空白处点一下：载入后前端把焦点落在某个数字框上（带蓝色高亮），光标拿开也去不掉，点一下空白才消（落点在右下角的空白，离 Painter 远）
  if (!ids) await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
  return page.evaluate(`app.canvas.ds.scale`);
}
/** 外层的近景：摆好第 step 步，ids 入镜，读矩形、裁剪 */
async function l6Focus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0], panel = false } = {}) {
  const s = await l6View(page, step, ids, { scale, vw, shift, panel });
  const r = await rects(page, rectExpr);
  return { r, clip: l4lCrop(union(...l6Rects(r)), { pad, minW, minH }, vw), scale: s };
}
/** rects 结果里像矩形的那些（{ row, ctrl } 成对的摊平；rectExpr 里顺带读的字符串 / 数组不算） */
const l6Rects = (r) => Object.values(r).flatMap((v) => (v && v.row ? [v.row, v.ctrl] : [v])).filter((v) => v && Number.isFinite(v.x) && Number.isFinite(v.w) && v.w > 0);
/** 摆好第 step 步的 L6，再进到 Anima T2T 的子图里（不走「进入子图」按钮，和它一样的结果）。ids 给了就把这些内层节点摆进视口，否则用 L6_IN_VIEW */
async function l6InsideView(page, step, { ids = null, scale = null, shift = [0, 0], vw = VP, view = L6_IN_VIEW, panel = false, outerView = L6_VIEW } = {}) {
  await ensureL6Inputs();
  await stage(page, l6Stage(step), l6Tab, { panel });
  if (outerView) await setView(page, outerView);
  await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`);
  await sleep(1200);
  await hideOverlays(page);
  if (ids) { const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw, G)); await centerOnG(page, ids, { scale: s, vw, shift, g: G }); } else if (view) await setView(page, view);
  await blurWidget(page);
  const s = await l6Inside(page);
  // 右侧面板收着时 t2tPanelRect 量到的不是面板（会走到别的容器上）：记成没有，裁剪别按它限宽
  if (!panel) s.right = null;
  return s;
}
/** 子图里的近景：摆好第 step 步、进子图、内层节点入镜，读矩形、裁剪（右边不超过右侧面板） */
async function l6InsideFocus(page, step, ids, rectExpr, { scale = null, pad = 90, minW = 900, minH = 500, vw = VP, shift = [0, 0], panel = false } = {}) {
  const s = await l6InsideView(page, step, { ids, scale, shift, vw, panel });
  const r = await rects(page, rectExpr);
  return { s, r, clip: insideClip(s, union(...l6Rects(r)), { pad, minW, minH, vw }), scale: s.scale };
}
/** 相关节点 + 落点那一块（新节点按 newSize 算，默认 270 × 110）的图坐标包围盒，和把它放进视口的缩放 */
async function l6Around(page, dropPos, around, vw, maxScale = 1, g = 'app.graph', newSize = [270, 110]) {
  return l5Around(page, dropPos, around, vw, maxScale, g, newSize);
}
/** 第 N 步的搜索框（外层 / 子图里）：摆好上一步，相关的节点和落点摆进视口，在落点右下的空白处单击、双击、输类名，第一条框出；Escape 收掉。rows：[{ k, re }] 要核的其它几行 */
async function searchShotL6(page, id, step, typeName, firstRe, dropPos, { around = [], vw = VP, inner = false, rows = [], maxScale = 1, panel = false, newSize = [270, 110] } = {}) {
  await ensureL6Inputs();
  if (inner) await stage(page, l6Stage(step - 1), l6Tab, { panel }), await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`), await sleep(1200);
  else await stage(page, l6Stage(step - 1), l6Tab, { panel });
  await hideOverlays(page);
  const { want, scale } = await l6Around(page, dropPos, around, vw, maxScale, inner ? G : 'app.graph', newSize);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  await page.insertText(typeName); await sleep(900);
  const r = await searchRows(page);
  console.log(`\n  搜「${typeName}」：${r.rows.map((q) => q.t.slice(0, 60)).join(' | ')}`);
  if (!r.rows.length || !firstRe.test(r.rows[0].t)) throw new Error(`搜「${typeName}」的第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
  for (const [k, re] of rows) if (!r.rows[k] || !re.test(r.rows[k].t)) throw new Error(`搜「${typeName}」的第 ${k + 1} 条不是 ${re}：${JSON.stringify(r.rows.map((q) => q.t))}`);
  await page.parkMouse(120, 990); await page.call('nextFrame');
  const png = await shot(page, searchClip(r.d), id, [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
  await page.key('Escape'); await sleep(400);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('Escape 之后搜索框没关：' + JSON.stringify(left));
  return png;
}
/** 第 N 步在 dropPos 加一个节点（外层 / 子图里）：摆好上一步、落点摆进视口、双击、输类名、回车、挪到位置点一下；核图里最后一个节点的 type 和位置。
 *  newSize：新节点画出来的大小（算落点那块放不放得下）；clickOffset：最后那一下点在节点左上角右下多少图坐标（默认 60 / 50，在节点身体里） */
async function addNodeL6(page, step, typeName, dropPos, { around = [], vw = VP, maxScale = 1, inner = false, panel = false, newSize = [270, 110], clickOffset = [60, 50] } = {}) {
  await ensureL6Inputs();
  if (inner) await stage(page, l6Stage(step - 1), l6Tab, { panel }), await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); app.canvas.openSubgraph(n.subgraph); return true; })()`), await sleep(1200);
  else await stage(page, l6Stage(step - 1), l6Tab, { panel });
  await hideOverlays(page);
  const g = inner ? G : 'app.graph';
  const { want, scale } = await l6Around(page, dropPos, around, vw, maxScale, g, newSize);
  await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
  const { at } = await openSearchAt(page, dropPos, vw);
  const before = await page.evaluate(`${g}._nodes.length`);
  await page.insertText(typeName); await sleep(800);
  await page.key('Enter'); await sleep(900);
  const n = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = ${g}; const n = g._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { id: String(n.id), type: n.type, pos: [...n.pos], scale: app.canvas.ds.scale }; })())`));
  if ((await page.evaluate(`${g}._nodes.length`)) !== before + 1 || n.type !== typeName) throw new Error(`回车后没加上 ${typeName}：${JSON.stringify({ n, before })}`);
  if ((await page.call('overlays')).length) throw new Error('回车后搜索框没关：' + JSON.stringify(await page.call('overlays')));
  const dx = (dropPos[0] - n.pos[0]) * n.scale, dy = (dropPos[1] - n.pos[1]) * n.scale;
  const target = { x: at.x + dx, y: at.y + dy };
  if (target.x < 60 || target.y < 50 || target.x > vw[0] - 20 || target.y > vw[1] - 70) throw new Error(`放节点的鼠标位置出视口了：${JSON.stringify({ at, n, dropPos, target })}`);
  await page.mouse('mouseMoved', at.x + dx / 2, at.y + dy / 2); await sleep(200);
  await page.mouse('mouseMoved', target.x, target.y); await sleep(300);
  await page.mouse('mouseMoved', target.x + 1, target.y + 1); await sleep(300);
  await page.click(target.x, target.y); await sleep(500);
  const fin = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = ${g}; const n = g._nodes.filter((x) => String(x.id) === '${n.id}').at(-1); return { id: String(n.id), type: n.type, pos: n.pos.map((v) => +v.toFixed(1)), last: String(g._nodes.at(-1).id), count: g._nodes.length, size: [...n.size], widgets: (n.widgets || []).map((w) => w.name + '=' + String(w.value).slice(0, 50)), value: Object.fromEntries((n.widgets || []).map((w) => [w.name, w.value])), inputs: n.inputs.map((i) => i.name + ':' + i.type + (i.widget ? '(w)' : '') + (i.link != null ? '=linked' : '')), outputs: (n.outputs || []).map((o) => o.name + ':' + o.type), properties: n.properties, text: (window.__shot.nodeEl(String(n.id))?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300) }; })())`));
  if (fin.type !== typeName || fin.last !== n.id || Math.abs(fin.pos[0] - dropPos[0]) > 3 || Math.abs(fin.pos[1] - dropPos[1]) > 3) throw new Error(`加 ${typeName} 之后不对：${JSON.stringify({ fin, dropPos })}`);
  const left = await settleBlank(page, Math.min(vw[0] - 120, Math.max(80, at.x + 160)), Math.min(vw[1] - 70, at.y + 240), vw);
  if (left.length) throw new Error(`放下 ${typeName} 之后还有弹层：${JSON.stringify(left)}`);
  console.log(`\n  ${typeName}（${fin.id}）放在 ${JSON.stringify(fin.pos)} ${fin.size.join('×')}：${fin.widgets.join(' | ')}；视图 ${scale.toFixed(3)}；节点文字「${fin.text.slice(0, 160)}」`);
  return { id: fin.id, fin, scale, at };
}
/** 摆好第 step - 1 步、把两头（和 extraIds）摆进视口，再真实拖线（dragLinkG）；截近景：① 在输出圆点外、② 在输入圆点外（两头挨得近时斜着错开） */
async function dragLinkL6(page, id, step, outKey, inKey, { extraIds = [], outLinks = null, vw = VP, pad = 90, pins = true, shift = [0, 40], scale = null, inner = false } = {}) {
  const [o, t] = [outKey.split('-')[0], inKey.split('-')[0]];
  let s;
  if (inner) s = await l6InsideView(page, step - 1, { ids: [o, t, ...extraIds], scale, shift, vw });
  else { await ensureL6Inputs(); await stage(page, l6Stage(step - 1), l6Tab); const sc = scale ?? await spanScaleG(page, [o, t, ...extraIds], vw); await centerOnG(page, [o, t, ...extraIds], { scale: sc, vw, shift }); await blurWidget(page); s = null; }
  const d = await dragLinkG(page, outKey, inKey, { outLinks, g: inner ? G : 'app.graph' });
  await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
  await blurWidget(page);
  await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(o)}, b: ${N(t)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
  const color = await page.call('slotColor', outKey) || C.blue;
  const ps = !pins ? [] : r.inn.x - (r.out.x + r.out.w) < 160 ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)] : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  const clip = inner ? insideClip(s, union(...flatten(r)), { pad, minW: 900, minH: 500, vw }) : l4lCrop(union(...flatten(r)), { pad, minW: 900, minH: 500 }, vw);
  return { png: await shot(page, clip, id, ps), r, color, ...d };
}
/** 数字框 / 文本框真填（点一下、Ctrl+A、输入、回车），框住那一栏截近景 */
async function typeWidgetShotL6(page, id, step, nodeId, widgetName, text, { extraIds = [], vw = VP, pad = 100, expect = null, minW = 900, minH = 500 } = {}) {
  const expr = `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`;
  const { clip } = await l6Focus(page, step, [nodeId, ...extraIds], expr, { vw, pad, minW, minH });
  await typeWidget(page, nodeId, widgetName, text, { expect });
  const left = await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
  if (left.length) throw new Error(`填完「${widgetName}」后还有弹层：${JSON.stringify(left)}`);
  const r2 = await rects(page, expr);
  console.log(`\n  「${widgetName}」填成 ${JSON.stringify(await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`))}`);
  return shot(page, l4lCrop(union(...flatten(r2)), { pad, minW, minH }, vw), id, [...rowPin(r2.w, '①', C.green)]);
}
/** 第 9 步：点 Anima T2T 底部的「进入子图」（真实点击），核 isSubgraphActive；返回进子图后的量测（前端「适应视图」给的视图） */
async function enterSubgraphL6(page) {
  const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${L6_SG_ID}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
  if (!b) throw new Error(`子图节点 ${L6_SG_ID} 底部没有「进入子图」`);
  await page.click(b.x, b.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) { if (Date.now() - t0 > 10000) throw new Error('点「进入子图」10 秒后还在外层'); await sleep(200); }
  await sleep(1500);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  await sleep(300);
  const s = await l6Inside(page);
  if (!s.isSub || !s.inEmpty || s.crumbs !== true) throw new Error('进子图之后的量测不对：' + JSON.stringify(s));
  console.log(`\n  进子图：${s.crumbText}；视图 ${s.scale.toFixed(3)} offset ${s.offset.map((v) => v.toFixed(1)).join(', ')}；括号 ${s.inputs.length} 行，灰点 (${s.inEmpty.screen.x.toFixed(0)}, ${s.inEmpty.screen.y.toFixed(0)})；${s.nodesN} 个内层节点；K采样器 ${JSON.stringify(s.ksPos)}`);
  return s;
}
/** 第 11 / 13 步：把内层节点 nodeId 的第 slot 个输入圆点拖到输入括号最下面的灰点上松手（真实拖动），核子图定义多一项 name、一条内层线到那个口、没有弹层 */
async function exposeDotL6(page, nodeId, slot, name) {
  const before = await l6Inside(page);
  const dot = (await rects(page, `{ d: ${S(`${nodeId}-in-${slot}`)} }`)).d;
  if (!before.inEmpty || !dot) throw new Error(`露 ${name} 口之前要有灰点和圆点：${JSON.stringify({ empty: !!before.inEmpty, dot: !!dot })}`);
  const to = before.inEmpty.screen;
  const on = await page.evaluate(`(() => { const el = document.elementFromPoint(${Math.round(to.x)}, ${Math.round(to.y)}); return el ? el.tagName : 'none'; })()`);
  if (on !== 'CANVAS') throw new Error(`灰点上 (${to.x.toFixed(0)}, ${to.y.toFixed(0)}) 不是画布而是 ${on}`);
  await page.drag({ x: dot.x + dot.w / 2, y: dot.y + dot.h / 2 }, { x: to.x, y: to.y }, { steps: 28, hold: 700 });
  await sleep(900);
  const after = await l6Inside(page);
  if (after.ov.length) await page.key('Escape');
  const k = before.inputs.length;
  if (after.inputs.length !== k + 1 || after.inputs.at(-1) !== name || !after.fromIn.includes(`${k}>${nodeId}.${slot}`) || after.innerLinks !== before.innerLinks + 1 || after.ov.length) throw new Error(`把 ${name} 拖到灰点上之后不对（inputs ${JSON.stringify(after.inputs)}，内层线 ${before.innerLinks} → ${after.innerLinks}，从括号出来的 ${JSON.stringify(after.fromIn)}，弹层 ${JSON.stringify(after.ov)}）`);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  console.log(`\n  ${nodeId}.${slot} → 灰点：括号里 ${after.inputs.join(' / ')}，内层线 ${after.innerLinks}，灰点下移到 y ${after.inEmpty.screen.y.toFixed(0)}`);
  return { before, after };
}
/** 第 12 步：按住 Ctrl 和 Alt 点一下 K采样器 的 Latent图像 圆点（modifiers 10：ctrl 2 + alt 1），核从 空Latent图像 来的那条线没了、两边圆点空着、不弹搜索框 */
async function unplugCtrlAltL6(page) {
  const before = await l6Inside(page);
  const dot = before.ksIn[3];
  if (!dot || before.ksLatentFrom !== '30.0' || before.emptyOutLinks !== 1) throw new Error(`断开之前 K采样器 的 latent_image 应接着 空Latent图像：${JSON.stringify({ dot: !!dot, from: before.ksLatentFrom, out: before.emptyOutLinks })}`);
  // 修饰键要真按下（rawKeyDown，页面收到的 pointer 事件才带 ctrlKey / altKey；只在鼠标事件上带 modifiers 10 这版前端不认——探测 figures-out/coldrun/l6xx/probe-unplug.mjs），
  // 先把鼠标挪到圆点上停一下（悬停时口的交互才挂上，33 的 disconnect_input 同），再点，松开修饰键
  const c = { x: dot.x + dot.w / 2, y: dot.y + dot.h / 2 };
  const KEYS = [['Control', 'ControlLeft', 17, 2], ['Alt', 'AltLeft', 18, 3]];
  for (const [k, code, vk, mod] of KEYS) await page.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod });
  await page.mouse('mouseMoved', c.x, c.y, { modifiers: 3 }); await sleep(350);
  await page.mouse('mousePressed', c.x, c.y, { button: 'left', clickCount: 1, modifiers: 3, buttons: 1 }); await sleep(60);
  await page.mouse('mouseReleased', c.x, c.y, { button: 'left', clickCount: 1, modifiers: 3, buttons: 0 });
  await sleep(800);
  for (const [k, code, vk] of [...KEYS].reverse()) await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const after = await l6Inside(page);
  if (after.ksLatentFrom !== null || after.emptyOutLinks !== 0 || after.innerLinks !== before.innerLinks - 1 || after.ov.length || after.isSub !== true) throw new Error(`Ctrl + Alt 点 Latent图像 圆点之后不对：${JSON.stringify({ from: after.ksLatentFrom, out: after.emptyOutLinks, links: `${before.innerLinks} → ${after.innerLinks}`, ov: after.ov })}`);
  console.log(`\n  Ctrl + Alt 点 K采样器 的 Latent图像 圆点：线断了（内层线 ${before.innerLinks} → ${after.innerLinks}），空Latent图像 的 Latent 圆点空着`);
  return { before, after };
}
/** 第 14 步：点面包屑上的 L6（真实点击）回到外面，核面包屑没了、实例左上角 image / mask / latent_image 三个口 */
async function l6BackOutside(page) {
  await clickBreadcrumbRoot(page);
  await hideOverlays(page);
  await page.parkMouse(1500, 950);
  const r = await rects(page, `(() => { const P = window.__shot; const n = app.graph._nodes.find((x) => String(x.id) === '${L6_SG_ID}'); return { isSub: app.extensionManager.workflow.isSubgraphActive, nodes: app.graph._nodes.length, names: n.inputs.map((i) => i.name), size: [...n.size], sg: ${N(L6_SG_ID)}, load: ${N(LOAD_ID)}, save: ${N(L6_SAVE_ID)}, compare: ${N(COMPARE_ID)}, imageDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_IMAGE_IN}'), maskDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_MASK_IN}'), latentDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-${L6_SLOT_LATENT_IN}'), widthDot: P.slotRect(${L6_SG_ID}, '${L6_SG_ID}-in-0'), crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width, ds: { scale: app.canvas.ds.scale, offset: [...app.canvas.ds.offset] }, ov: P.overlays().map((o) => o.text.slice(0, 30)) }; })()`);
  if (r.isSub || r.crumbs || r.nodes !== 4 || !r.imageDot || !r.maskDot || !r.latentDot || r.names.join() !== 'width,height,text,text_1,seed,unet_name,clip_name,vae_name,lora_name,value,image,strength,mask,latent_image') throw new Error('回到外面之后副本不对：' + JSON.stringify(r));
  console.log(`\n  回到外面：副本 ${r.size.join('×')}，inputs ${r.names.join(',')}；视图 ${r.ds.scale.toFixed(3)}`);
  return r;
}
/** 第 10 步：子图里 加载模型补丁 的 名称 下拉真点选（鼠标停在那一项上先截一张：按钮上已预显那一项、列表里三项），核控件的值 */
async function selectComboInL6(page, step, widgetText, { hoverShot = null, vw = VP } = {}) {
  const id = L6_IN_PATCH;
  const sel = `[data-node-id="${id}"] [data-widget-name="name"] button[role=combobox]`;
  const { r } = await l6InsideFocus(page, step, [id, L5_IN_SWITCH], `({ n: ${N(id)}, btn: P.center(${JSON.stringify(sel)}) })`, { pad: 80, minW: 900, minH: 500, vw });
  await page.click(r.btn.x, r.btn.y);
  const pop = await page.call('waitOverlay', 'listbox|option', 5000);
  if (!pop) throw new Error(`点「名称」下拉框后没有列表：` + JSON.stringify(await page.call('overlays')));
  await sleep(400);
  const opt = await rects(page, `(() => { const P = window.__shot; const el = [...document.querySelectorAll('[role=option]')].find((e) => e.getBoundingClientRect().height > 0 && e.innerText.trim() === ${JSON.stringify(widgetText)}); if (!el) return null; const lb = el.closest('[role=listbox]') || el.parentElement; return { c: P.center(el), r: P.rect(el), list: P.rect(lb), items: [...lb.querySelectorAll('[role=option]')].map((e) => ({ t: e.innerText.trim(), r: P.rect(e) })) }; })()`);
  if (!opt) throw new Error(`下拉里没有「${widgetText}」：` + JSON.stringify(await page.evaluate(`[...document.querySelectorAll('[role=option]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.innerText.trim())`)));
  await page.mouse('mouseMoved', opt.c.x, opt.c.y); await sleep(500);
  let png = null;
  if (hoverShot) png = await shot(page, insideClip({ right: null }, union(r.n, opt.list), { pad: 60, minW: 900, minH: 500, vw }), hoverShot, [{ kind: 'box', x: opt.r.x - 3, y: opt.r.y - 3, w: opt.r.w + 6, h: opt.r.h + 6, color: C.amber }]);
  await page.click(opt.c.x, opt.c.y); await sleep(600);
  await page.mouse('mouseMoved', r.n.x + r.n.w / 2, r.n.y - 15); await sleep(500);
  const value = await page.evaluate(`app.extensionManager.workflow.activeSubgraph._nodes.find((n) => String(n.id) === '${id}').widgets.find((w) => w.name === 'name')?.value`);
  if (value !== widgetText) throw new Error(`选完之后「名称」是「${value}」，不是「${widgetText}」`);
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('选完之后下拉没关：' + JSON.stringify(left));
  await blurWidget(page);
  console.log(`\n  「名称」选成 ${value}（列表 ${opt.items.map((i) => i.t).join(' / ')}）`);
  return { value, png };
}
/** 整幅画布（04-02）：固定 L5 存下时的视图 L6_VIEW（56%），右侧面板收起，裁剪从左侧栏右缘 / 标签栏下缘起到最右 / 最下面的节点再留 60 */
async function l6Canvas(page, step, rectExpr, { vw = VP, view = L6_VIEW } = {}) {
  await l6View(page, step, null, { vw, view });
  return { ...(await wholeClipL6(page, vw)), ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框（视图已摆好）：从左侧栏右缘 / 标签栏下缘起到最右 / 最下面的节点再留 60，高度至少 700 */
async function wholeClipL6(page, vw = VP) {
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return P.rectOf(b); })()`);
  const clip = { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(vw[0], Math.ceil(all.x + all.w + 60)) - CANVAS_MIN.x, height: Math.min(vw[1], Math.max(Math.ceil(all.y + all.h + 60), CANVAS_MIN.y + 700)) - CANVAS_MIN.y };
  return { all, clip, scale: await page.evaluate(`app.canvas.ds.scale`) };
}
/** 第 37 / 60 步：点 Anima T2T 的 text 框（多行文本）、Ctrl+A、输入、回车（真实输入；回车在多行框里是换行，学习者照做也一样），在空白处点一下收焦点；框住 text 那一栏截近景 */
async function promptShotL6(page, id, step, text) {
  const expr = `({ n: ${N(L6_SG_ID)}, text: ${W(L6_SG_ID, 'text')}, neg: ${W(L6_SG_ID, 'text_1')} })`;
  const { clip } = await l6Focus(page, step, [L6_SG_ID], expr, { pad: 50, minW: 900, minH: 700 });
  const c = await rects(page, `P.center('[data-node-id="${L6_SG_ID}"] [data-widget-name="text"] textarea, [data-node-id="${L6_SG_ID}"] [data-widget-name="text"] input')`);
  if (!c) throw new Error('Anima T2T 上没有 text 框');
  await page.click(c.x, c.y); await sleep(150);
  await page.key('a', { ctrl: true }); await sleep(100);
  await page.insertText(text); await sleep(150);
  await page.key('Enter'); await sleep(400);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error(`填完 text 后还有弹层：${JSON.stringify(left)}`);
  const v = await page.evaluate(`({ text: String(window.__shot.widget(${L6_SG_ID}, 'text')), neg: String(window.__shot.widget(${L6_SG_ID}, 'text_1')), shown: (document.querySelector('[data-node-id="${L6_SG_ID}"] [data-widget-name="text"] textarea')?.value ?? document.querySelector('[data-node-id="${L6_SG_ID}"] [data-widget-name="text"] input')?.value ?? '') })`);
  if (v.text.trim() !== text || v.shown.trim() !== text || !/^worst quality/.test(v.neg)) throw new Error(`text 填完不对：${JSON.stringify({ text: v.text.slice(0, 60), shown: v.shown.slice(0, 60), neg: v.neg.slice(0, 30) })}`);
  console.log(`\n  text「${v.text.slice(0, 60)}${v.text.endsWith('\n') ? '…（回车多了一个换行）' : ''}」text_1「${v.neg.slice(0, 30)}…」`);
  const r2 = await rects(page, expr);
  return shot(page, clip, id, [{ kind: 'box', x: r2.text.row.x - 2, y: r2.text.row.y - 2, w: r2.text.row.w + 4, h: r2.text.row.h + 4, color: C.green }, pinBeside(r2.text.row, '①', C.green, 'left')]);
}
/** 第 56 / 57 步：把 获取图像尺寸 右边的圆点拖到 空Latent图像 的数字框上松手（真实拖动，01-02 的 dragToWidget）：数字框变成输入圆点；近景 ① 来源圆点、② 变出来的输入圆点 */
async function widgetInputShotL6(page, id, step, outKey, nodeId, widgetName, slot) {
  const expr = `({ a: ${N(GETSIZE_ID)}, b: ${N(nodeId)}, out: ${S(outKey)}, ctrl: ${W(nodeId, widgetName)} })`;
  const { clip } = await l6Focus(page, step, [GETSIZE_ID, nodeId], expr, { scale: 1, pad: 80, minW: 900, minH: 500 });
  await dragToWidget(page, outKey, nodeId, widgetName);
  const left = await settleBlank(page, VP[0] - 150, VP[1] - 80);
  if (left.length) throw new Error(`拖到「${widgetName}」上之后还有弹层：${JSON.stringify(left)}`);
  const r2 = await rects(page, `({ a: ${N(GETSIZE_ID)}, b: ${N(nodeId)}, out: ${S(outKey)}, inn: ${S(`${nodeId}-in-${slot}`)}, input: document.querySelector('[data-node-id="${nodeId}"] [data-widget-name="${widgetName}"] input') != null, inputs: app.graph._nodes.find((n) => String(n.id) === '${nodeId}').inputs.map((i) => i.name + ':' + (i.link != null ? '接' : '-')), text: (P.nodeEl(${nodeId})?.innerText || '').replace(/\\s+/g, ' ') })`);
  if (r2.input || !r2.inn || r2.inputs[slot] !== `${widgetName}:接`) throw new Error(`拖到「${widgetName}」框上之后不对：${JSON.stringify(r2)}`);
  console.log(`\n  「${widgetName}」框变成了输入圆点（${r2.inn.x.toFixed(0)},${r2.inn.y.toFixed(0)}）；空Latent图像 的输入 ${r2.inputs.join(' ')}；节点文字「${r2.text}」`);
  return shot(page, clip, id, [dotPin(r2.out, '①', C.blue), dotPin(r2.inn, '②', C.blue, 'left')]);
}
// ---- 遮罩编辑器（第 15–18 步；全屏弹层，票 33 核的布局：加载图像 上右键 → 菜单最下面「用遮罩编辑器打开」（1000 高要滚一下）；画笔默认当前工具；厚度 数字框 1–250；保存后 加载图像 换成 clipspace 文件）----
const MASKD = `[...document.querySelectorAll('[role=dialog]')].find((d) => /遮罩编辑器/.test(d.innerText) && d.getBoundingClientRect().height > 500)`;
const MASK_THICK = `${MASKD}.querySelector('input[type=number][max="250"]')`;
const MASK_BTN = (t) => `[...(${MASKD}).querySelectorAll('button')].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
/** 第 15 步：在 加载图像 的预览图上点右键，菜单太长就在菜单上滚轮向下滚，点「用遮罩编辑器打开」；返回弹层的量测（工具栏、笔刷设置、图的位置、保存 / 取消） */
async function openMaskEditorL6(page) {
  const r = await rects(page, `({ n: ${N(LOAD_ID)}, img: P.domRect('[data-node-id="${LOAD_ID}"] [data-testid=main-image]') })`);
  const img = r.img?.w ? r.img : { x: r.n.x + r.n.w / 2, y: r.n.y + 60, w: 0, h: 0 };
  const at = { x: img.x + img.w / 2, y: img.y + img.h / 2 };
  await page.rightClick(at.x, at.y);
  const menu = await page.call('waitOverlay', 'menu', 5000);
  if (!menu) throw new Error('在 加载图像 上点右键没有菜单：' + JSON.stringify(await page.call('overlays')));
  await sleep(500);
  const itemSel = `[...document.querySelectorAll('[role=menu] [role=menuitem]')].find((e) => e.getBoundingClientRect().height > 0 && e.innerText.trim() === '用遮罩编辑器打开')`;
  let it = await rects(page, `({ r: P.rect(${itemSel}), menu: P.domRect('[role=menu]'), items: [...document.querySelectorAll('[role=menu] [role=menuitem]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.innerText.trim().replace(/\\s+/g, ' ')) })`);
  if (!it.r) throw new Error(`右键菜单里没有「用遮罩编辑器打开」：${JSON.stringify(it.items)}`);
  console.log(`\n  右键菜单 ${it.items.length} 项：「${it.items.join(' / ')}」；「用遮罩编辑器打开」在 y ${it.r.y.toFixed(0)}–${(it.r.y + it.r.h).toFixed(0)}`);
  if (it.r.y + it.r.h > VP[1] - 8) {
    const on = { x: it.menu.x + Math.min(60, it.menu.w / 2), y: Math.min(VP[1] - 60, it.menu.y + it.menu.h - 60) };
    await page.mouse('mouseMoved', on.x, on.y); await sleep(300);
    for (let i = 0; i < 3; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(on.x), y: Math.round(on.y), deltaX: 0, deltaY: 120 }); await sleep(250); }
    it = await rects(page, `({ r: P.rect(${itemSel}), menu: P.domRect('[role=menu]') })`);
    if (it.r.y + it.r.h > VP[1] - 8) throw new Error(`菜单滚了之后「用遮罩编辑器打开」还在 y ${(it.r.y + it.r.h).toFixed(0)}，点不到`);
    console.log(`\n  菜单太长，在菜单上滚轮向下滚了三下：「用遮罩编辑器打开」挪到 y ${it.r.y.toFixed(0)}–${(it.r.y + it.r.h).toFixed(0)}`);
  }
  await page.click(it.r.x + it.r.w / 2, it.r.y + it.r.h / 2);
  const dlg = await page.call('waitOverlay', '遮罩编辑器', 8000);
  if (!dlg) throw new Error('点「用遮罩编辑器打开」之后没有遮罩编辑器：' + JSON.stringify(await page.call('overlays')));
  await sleep(1200);
  await page.mouse('mouseMoved', 800, 60); await sleep(300);
  const m = await rects(page, `(() => { const P = window.__shot; const D = ${MASKD}; const canvases = [...D.querySelectorAll('canvas')].map((c) => ({ r: P.rect(c), w: c.width, h: c.height })); return { dlg: P.rect(D), tools: [...D.querySelectorAll('.maskEditor_toolPanelContainer')].map((e, i) => ({ i, r: P.rect(e), title: e.getAttribute('title') || e.getAttribute('aria-label') || '', selected: e.classList.contains('maskEditor_toolPanelContainerSelected') })), thick: P.rect(${MASK_THICK}), thickValue: (${MASK_THICK})?.value ?? null, range: (() => { const el = (() => { let e = ${MASK_THICK}; while (e && !e.querySelector('input[type=range]')) e = e.parentElement; return e?.querySelector('input[type=range]') ?? null; })(); return el ? { r: P.rect(el), value: el.value } : null; })(), save: (() => { const r = P.rect(${MASK_BTN('保存')}); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })(), cancel: (() => { const r = P.rect(${MASK_BTN('取消')}); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })(), canvas: canvases, title: P.textRect(/^遮罩编辑器$/), ov: P.overlays().map((o) => o.text.slice(0, 40)) }; })()`);
  if (!m.thick || !m.save || !m.cancel || !m.canvas.length) throw new Error('遮罩编辑器的量测不对：' + JSON.stringify(m));
  console.log(`\n  遮罩编辑器：弹层 ${JSON.stringify([m.dlg.x, m.dlg.y, m.dlg.w, m.dlg.h].map(Math.round))}；图 ${m.canvas.map((c) => `${c.w}×${c.h}@(${c.r.x.toFixed(0)},${c.r.y.toFixed(0)} ${c.r.w.toFixed(0)}px)`).join(' ')}；工具 ${m.tools.map((t) => `${t.i}:${t.title || '?'}@y${t.r.y.toFixed(0)}${t.selected ? '[Selected]' : ''}`).join(' ')}；厚度 ${m.thickValue}；保存 (${m.save.x.toFixed(0)},${m.save.y.toFixed(0)})`);
  return m;
}
/** 关掉遮罩编辑器（不保存）：Escape；没关就点「取消」。核弹层没了 */
async function closeMaskEditorL6(page) {
  await page.key('Escape'); await sleep(600);
  if ((await page.evaluate(`!!(${MASKD})`))) { const c = await rects(page, `(() => { const r = P.rect(${MASK_BTN('取消')}); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })()`); await page.click(c.x, c.y); await sleep(800); }
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('遮罩编辑器没关干净：' + JSON.stringify(left));
}
/** 第 16 步：点 厚度 的数字框、Ctrl+A、输 100、回车；核框里是 100、滑块跟着走 */
async function setThicknessL6(page, value = 100) {
  const t = await rects(page, `({ c: (() => { const r = P.rect(${MASK_THICK}); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })() })`);
  if (!t.c) throw new Error('笔刷设置里没有 厚度 的数字框');
  await page.click(t.c.x, t.c.y); await sleep(150);
  await page.key('a', { ctrl: true }); await sleep(100);
  await page.insertText(String(value)); await sleep(150);
  await page.key('Enter'); await sleep(500);
  const v = await rects(page, `({ value: (${MASK_THICK})?.value ?? null, range: (() => { const el = (() => { let e = ${MASK_THICK}; while (e && !e.querySelector('input[type=range]')) e = e.parentElement; return e?.querySelector('input[type=range]') ?? null; })(); return el ? el.value : null; })() })`);
  if (v.value !== String(value)) throw new Error(`厚度 填完是「${v.value}」，不是 ${value}`);
  console.log(`\n  厚度 ${value}（滑块 ${v.range}）`);
  return v;
}
/** 脸的笔迹（图坐标 1024²：眼睛 y≈370、嘴 y≈455，脸 x≈350–650、y≈280–520）：六行来回，比脸大一圈；返回屏幕坐标点列 */
function faceStrokeL6(m) {
  const c = m.canvas.at(-1);
  const sc = c.w / c.r.w;
  const rows = [[290, 90], [330, 130], [370, 150], [410, 150], [450, 130], [490, 90]];
  const pts = [];
  rows.forEach(([y, hw], i) => {
    const xs = []; for (let x = 500 - hw; x <= 500 + hw; x += 20) xs.push(x);
    if (i % 2) xs.reverse();
    for (const x of xs) pts.push([c.r.x + x / sc, c.r.y + y / sc]);
  });
  return pts;
}
/** 第 17 步：在脸上按住左键来回涂（CDP stroke），核画布上非零像素的占比；鼠标停在最后一点（画笔的圆圈在鼠标下） */
async function paintFaceL6(page, m) {
  const pts = faceStrokeL6(m);
  await page.mouse('mouseMoved', pts[0][0], pts[0][1]); await sleep(300);
  await page.stroke(pts, { gapMs: 20 }); await sleep(800);
  const cov = await page.evaluate(`JSON.stringify((() => { const D = ${MASKD}; return [...D.querySelectorAll('canvas')].map((c, i) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let nz = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 0) nz++; return i + ':' + c.width + 'x' + c.height + ' ' + (100 * nz / (d.length / 4)).toFixed(1) + '%'; }); })())`).then(JSON.parse);
  console.log(`\n  涂完各画布非零占比：${cov.join(' | ')}；鼠标停在 (${pts.at(-1)[0].toFixed(0)}, ${pts.at(-1)[1].toFixed(0)})`);
  const main = cov.map((s) => { const m = /^(\d+):(\d+)x(\d+) ([\d.]+)%$/.exec(s); return m && Number(m[2]) >= 1024 ? { i: Number(m[1]), pct: Number(m[4]) } : null; }).filter((x) => x && x.pct > 0 && x.pct < 60);
  if (!main.length || main[0].pct < 5 || main[0].pct > 24) throw new Error(`涂完脸上非零像素占比不在 5–24%：${cov.join(' | ')}`);
  console.log(`\n  画笔那一层（画布 ${main[0].i}）涂了 ${main[0].pct}% 的像素`);
  return { pts, cov };
}
/** 第 18 步：点「保存」，核弹层关了、加载图像 的 图像 换成 clipspace-painted-masked-<数字>.png、input/ 里多出 4 个 clipspace 文件；文件名写进 sidecar-34.json（之后各步的 l6Stage 用） */
async function saveMaskL6(page) {
  const before = (readdirSync(INPUT_DIR)).filter((f) => /^clipspace-/.test(f)).sort();
  const b = await rects(page, `(() => { const r = P.rect(${MASK_BTN('保存')}); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })()`);
  if (!b) throw new Error('遮罩编辑器右上没有「保存」');
  await page.click(b.x, b.y); await sleep(2500);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const left = (await page.call('overlays')).filter((o) => !/控制逐渐|噪波/.test(o.text));
  if (left.length) throw new Error('点「保存」之后遮罩编辑器没关：' + JSON.stringify(left));
  const st = await rects(page, `({ value: P.widget(${LOAD_ID}, 'image'), shown: document.querySelector('[data-node-id="${LOAD_ID}"] [data-widget-name="image"] button[role=combobox]')?.innerText ?? document.querySelector('[data-node-id="${LOAD_ID}"] [data-widget-name="image"] input')?.value ?? null, main: P.domRect('[data-node-id="${LOAD_ID}"] [data-testid=main-image]') })`);
  const files = (readdirSync(INPUT_DIR)).filter((f) => /^clipspace-/.test(f)).sort();
  const fresh = files.filter((f) => !before.includes(f));
  const mm = /^clipspace-painted-masked-(\d+)\.png/.exec(st.value || '');
  if (!mm || !fresh.includes(mm[0])) throw new Error(`点「保存」之后 加载图像 的 图像 是「${st.value}」，input/ 里新多出的 clipspace 文件 ${JSON.stringify(fresh)}`);
  for (const k of ['mask', 'paint', 'painted', 'painted-masked']) if (!fresh.includes(`clipspace-${k}-${mm[1]}.png`)) throw new Error(`input/ 里少了 clipspace-${k}-${mm[1]}.png：${JSON.stringify(fresh)}`);
  const side = readSidecar() || {};
  side.clipspace = st.value;
  mkdirSync(L6XX_DIR, { recursive: true });
  writeFileSync(L6_SIDECAR, JSON.stringify(side, null, 2));
  console.log(`\n  点「保存」：加载图像 的 图像 一栏「${st.shown}」（模型 ${st.value}）；input/ 里多出 ${fresh.join(', ')}；写进 sidecar-34.json`);
  return { value: st.value, files: fresh, shown: st.shown, main: st.main };
}
// ---- Painter（第 43–47 步；票 33 核的：放下来 450 × 800，上面 512² 黑画布，光标大小 是滑块，画笔默认当前工具，笔迹在别处点一下才存成 input/painter-<节点号>-<时间戳>.png）----
const PAINTER_EL = `P.nodeEl(${PAINTER_ID})`;
const PAINTER_SLIDER = `(${PAINTER_EL})?.querySelectorAll('[role=slider]')[0]`;
/** 第 45 步：按住 光标大小 滑块的圆点往右拖到轨道中间（真实拖动），核 aria-valuenow 到 100 左右；读模型里的 painterBrushSize */
async function dragCursorSliderL6(page) {
  const h = await rects(page, `(() => { const el = ${PAINTER_SLIDER}; if (!el) return null; let t = el.parentElement; while (t && t.getBoundingClientRect().width < 60) t = t.parentElement; const tr = P.rect(t); return { now: Number(el.getAttribute('aria-valuenow')), min: Number(el.getAttribute('aria-valuemin') ?? 0), max: Number(el.getAttribute('aria-valuemax') ?? 200), track: tr, c: P.center(el) }; })()`);
  if (!h) throw new Error('Painter 里没有 光标大小 的滑块');
  const track = h.track.w >= 100 ? h.track : { x: h.c.x - 70, y: h.c.y - 10, w: 140, h: 20 };
  const hx = track.x + (track.w * (h.now - h.min)) / (h.max - h.min);
  const to = Math.round(track.x + track.w / 2);
  console.log(`\n  光标大小 滑块原来是 ${h.now}（${h.min}–${h.max}，轨道 x ${track.x.toFixed(0)}–${(track.x + track.w).toFixed(0)}），拖到 ${to}`);
  await page.mouse('mouseMoved', hx - 2, track.y + track.h / 2); await sleep(300);
  await page.drag({ x: hx - 2, y: track.y + track.h / 2 }, { x: to, y: track.y + track.h / 2 }, { steps: 16, hold: 300 }); await sleep(500);
  const after = await rects(page, `({ now: Number((${PAINTER_SLIDER})?.getAttribute('aria-valuenow')), brush: app.graph._nodes.find((n) => String(n.id) === '${PAINTER_ID}').properties?.painterBrushSize })`);
  if (after.now < 80 || after.now > 120) throw new Error(`拖完 光标大小 是 ${after.now}，不是 100 左右`);
  console.log(`\n  拖完光标大小 ${after.now}（模型 painterBrushSize ${after.brush}）`);
  return { before: h, after };
}
/** 左上角那一块的笔迹（底图坐标 1024²：60–560 × 40–420 = 樱花后面那块；接了底图之后画布内部也是 1024²，没接时是 512²，按 c.iw / 1024 缩）：十二行来回 */
function painterBlockL6(c) {
  const sc = c.iw / c.w, k = c.iw / 1024;
  const pts = [];
  let row = 0;
  for (let y = 56; y <= 408; y += 32) {
    const xs = []; for (let x = 70; x <= 550; x += 40) xs.push(x);
    if (row % 2) xs.reverse();
    for (const x of xs) pts.push([c.x + (x * k) / sc, c.y + (y * k) / sc]);
    row++;
  }
  return pts;
}
const painterCanvasRect = (page) => rects(page, `(() => { const c = ${PAINTER_EL}?.querySelector('canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, iw: c.width, ih: c.height }; })()`);
/** 第 46 步：用画笔在画布左上角来回涂一块（CDP stroke），核画布上非零像素的占比 */
async function paintBlockL6(page) {
  const c = await painterCanvasRect(page);
  if (!c) throw new Error('Painter 里没有画布');
  const pts = painterBlockL6(c);
  await page.mouse('mouseMoved', pts[0][0], pts[0][1]); await sleep(300);
  await page.stroke(pts, { gapMs: 14 }); await sleep(1000);
  const cov = await page.evaluate(`(() => { const P = window.__shot; const c = ${PAINTER_EL}.querySelector('canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let nz = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 0) nz++; return { iw: c.width, ih: c.height, pct: +(100 * nz / (d.length / 4)).toFixed(1) }; })()`);
  if (cov.pct < 12 || cov.pct > 36) throw new Error(`涂完左上角那块非零像素占比 ${cov.pct}%，不在 12–36%`);
  console.log(`\n  Painter 画布 ${c.iw}×${c.ih}（屏幕 ${c.w.toFixed(0)} px）；涂了 ${pts.length} 个点，非零像素 ${cov.pct}%；鼠标停在 (${pts.at(-1)[0].toFixed(0)}, ${pts.at(-1)[1].toFixed(0)})`);
  return { c, pts, cov };
}
/** 第 47 步：在空白处点一下（真实点击：取消选中、工具栏没了）。笔迹文件不是这一下存的——前端只在点「运行」时（graphToPrompt）调 Painter 的 serializeValue 把画布上传成
 *  input/painter-<节点号>-<时间戳>.png、把控件改成那个文件名（探测 probe-store.mjs：点空白、changeTracker.checkState、app.graph.serialize 都不存）。这里照「运行」那样调一次
 *  app.graphToPrompt()（只上传、不提交），读回 mask 控件的值写进 sidecar-34.json（之后各步的 l6Stage 用） */
async function storePainterL6(page) {
  const before = readdirSync(INPUT_DIR).filter((f) => /^painter-/.test(f)).sort();
  await settleBlank(page, VP[0] - 150, VP[1] - 80);
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const st = await rects(page, `({ mask: P.widget(${PAINTER_ID}, 'mask'), tb: !!document.querySelector('[data-testid=selection-toolbox]'), sel: P.selectedIds() })`);
  if (st.tb || st.sel.length) throw new Error(`在空白处点一下之后节点还选着：${JSON.stringify(st)}`);
  await page.evaluate(`(async () => { await app.graphToPrompt(); return true; })()`, { timeoutMs: 60000 });
  await sleep(800);
  const mask = await page.evaluate(`String(window.__shot.widget(${PAINTER_ID}, 'mask'))`);
  const files = readdirSync(INPUT_DIR).filter((f) => /^painter-/.test(f)).sort();
  const fresh = files.filter((f) => !before.includes(f));
  if (!/^painter-\d+-\d+\.png/.test(mask || '') || !fresh.includes(mask.replace(/ \[input\]$/, ''))) throw new Error(`graphToPrompt 之后 Painter 的 mask 是「${mask}」，input/ 里新多出 ${JSON.stringify(fresh)}`);
  const side = readSidecar() || {};
  side.painter = mask;
  side.painterBrushSize = await page.evaluate(`app.graph._nodes.find((n) => String(n.id) === '${PAINTER_ID}').properties?.painterBrushSize ?? null`);
  writeFileSync(L6_SIDECAR, JSON.stringify(side, null, 2));
  console.log(`\n  在空白处点一下：选区工具栏没了；点「运行」时（graphToPrompt）Painter 把笔迹存成 ${fresh.join(', ')}，mask 控件「${mask}」；写进 sidecar-34.json（painterBrushSize ${side.painterBrushSize}）`);
  return { mask, files: fresh, tb: st.tb, before: st.mask };
}
// ---- 真出图（04-02）：产物 output/Anima/L6_*.png（L6_face / L6_umbrella / 临时的 L6_masktmp / L6_paintertmp），整批跑完再删 ----
const l6Products = [];
const l6Deferred = [];
const L6_FRONT_DIR = join(ROOT, 'figures-out', 'l6-front');
/** 摆好某一步的 L6（l6Stage(step)），点 Run 栏「运行」，等到 progressNode 在跑（进度 ≥ minProgress）时截一张（progressId）；fast 为真时不等进度。
 *  free 为真时出图前 POST /free 清缓存；为假时走缓存（上一次真出图之后没有别的任务的话几秒就完，预览图像 / 图像对比 的图照样送到节点上）。
 *  跑完核产物、核 prompt（expect(api, extra, check) 返回问题列表），产物另存 figures-out/l6-front/<tag>/（PNG 加嵌的 api / workflow JSON，不入库、不进 MAP，只给票 35 对照）。
 *  after({ page, entry, outs, extra, api, check, secs }) 在产物删掉之前再截一张 / 拼图 / 存结果图，返回的对象并进 extra */
async function l6RunShot(page, id, step, { progressNode = `${L6_SG_ID}:${L6_IN_KS}`, minProgress = 0.15, progressId = id, extraIds = [], free = false, fast = false, tag = null, expect = null, after = null, vw = VP, view = L6_VIEW, shot: doShot = true } = {}) {
  await assertQueueEmpty({ free });
  await ensureL6Inputs();
  await stage(page, l6Stage(step), l6Tab);
  await setView(page, view);
  await page.call('nextFrame');
  await blurWidget(page);
  await settle(page, vw[0] - 150, vw[1] - 80);
  await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  const t0 = Date.now();
  let st = { p: 0, n: null };
  if (!fast) {
    while (Date.now() - t0 < 600000) { st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode })`)); if (st.p >= minProgress && st.n === String(progressNode)) break; await sleep(120); }
    if (st.n !== String(progressNode)) throw new Error(`没等到节点 ${progressNode} 的进度条（最后是 ${JSON.stringify(st)}）`);
  }
  const counterText = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' ') || ''`);
  if (!fast && !/^1 个活动任务/.test(counterText)) throw new Error(`Run 栏没显示「1 个活动任务」：「${counterText}」`);
  if (fast) await page.evaluate(`(() => { document.querySelectorAll('.p-toast').forEach((e) => e.remove()); return true; })()`);
  else await hideOverlays(page, 1500);
  await page.call('nextFrame');
  let png = null;
  if (doShot) {
    const ui = await rects(page, `(() => { const P = window.__shot; const cancel = document.querySelector('button[aria-label="取消当前任务"]'); return { cancel: P.rect(cancel), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), nodes: [${[...new Set([L6_SG_ID, ...extraIds])].join(', ')}].map((i) => P.nodeRect(i)), cancelOpacity: cancel ? getComputedStyle(cancel).opacity : null, cancelDisabled: cancel?.disabled, p: window.__shotProgress, n: window.__shotProgressNode }; })()`);
    const red = ui.cancelOpacity === '1' && ui.cancelDisabled === false;
    console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${counterText}」，取消按钮 opacity ${ui.cancelOpacity}${fast ? (red ? '（× 红抓到了）' : '（× 已经变回灰色，没抓到红的瞬间）') : ''}`);
    if (!fast && !red) throw new Error('运行中的样子不对（要「1 个活动任务」、× 是红的）：' + JSON.stringify({ counterText, cancelOpacity: ui.cancelOpacity }));
    const clip = { x: CANVAS_MIN.x, y: 0, width: vw[0] - CANVAS_MIN.x, height: Math.min(vw[1], Math.ceil(Math.max(...ui.nodes.filter(Boolean).map((n) => n.y + n.h)) + 50)) };
    png = await shot(page, clip, progressId, [
      { kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber },
      { kind: 'box', x: ui.nodes[0].x - 3, y: ui.nodes[0].y - 3, w: ui.nodes[0].w + 6, h: ui.nodes[0].h + 6, color: C.green },
    ]);
  }
  const entry = await waitHistory(run.before, 15 * 60 * 1000);
  const outs = outputFiles(entry);
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n  出图：${outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${secs} s）`);
  const extra = {};
  let api = Array.isArray(entry.prompt) ? entry.prompt[2] : null;
  for (const f of outs) {
    if (/^ComfyUI_temp_|^comfy\.compare\./.test(f.filename)) { console.log(`\n  ${f.filename} 是预览 / 图像对比 的临时文件，不算产物`); continue; }
    if (f.subfolder.replace(/\\/g, '/') !== 'Anima' || !/^L6_[A-Za-z]+_\d+_\.png$/.test(f.filename)) throw new Error(`产物不在 output/Anima/L6_*.png：${f.subfolder}/${f.filename}`);
    const local = join(OUTPUT_DIR, 'Anima', f.filename);
    if (!existsSync(local)) { console.log(`\n  ${f.filename} 是缓存命中的输出节点列出来的，没有新文件`); continue; }
    const buf = readFileSync(local);
    const texts = pngTexts(buf);
    if (texts.prompt) { const p = JSON.parse(texts.prompt); if (!api || Object.keys(p).length > Object.keys(api).length) api = p; }
    if (tag) {
      const dir = join(L6_FRONT_DIR, tag);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, f.filename), buf);
      if (texts.prompt) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.api.json')), texts.prompt);
      if (texts.workflow) writeFileSync(join(dir, f.filename.replace(/\.png$/, '.workflow.json')), texts.workflow);
    }
    extra[f.filename] = { buf, size: pngSize(buf), file: f, texts };
    l6Deferred.push(local);
    l6Products.push(`Anima/${f.filename}`);
  }
  if (tag) console.log(`\n  产物已存 figures-out/l6-front/${tag}/（${Object.keys(extra).join(', ')}）`);
  const check = (re) => {
    const hit = Object.entries(extra).find(([name]) => re.test(name));
    if (!hit) throw new Error(`${id}：产物里没有匹配 ${re} 的文件：${JSON.stringify(Object.keys(extra))}`);
    return hit[1];
  };
  if (expect) { const bad = expect(api, extra, check); if (bad.length) throw new Error(`${id} 的 prompt 不对：${bad.join('；')}`); console.log(`\n  prompt 核过`); }
  const more = after ? await after({ page, entry, outs, extra, api, check, secs }) : {};
  // after 钩子返回的是统计（遮罩外像素差那一行），不进 extra——extra 会被当成 PNG 写到 figures-out/screens/ 下
  return { png, extra: {}, stats: more || {}, file: outs.map((f) => `${f.subfolder}/${f.filename}`).join(', '), compare: true };
}
/** 在第 step 步的工作流上加一条临时的 保存图像（前缀 prefix）：fromId 的第 fromSlot 个输出直接存（viaMask 为假），或先过一个临时的 MaskToImage 再存（viaMask 为真，遮罩存成黑白图），
 *  点「运行」（其余节点走缓存，几秒），拿产物；存成 figures-out/<outId>/（嵌的 prompt 是这次的、workflow 另存第 step 步干净的那份），产物和别的真出图一起删 */
async function saveViaTempL6(page, step, fromId, fromSlot, prefix, outId, { viaMask = false } = {}) {
  const wf = l6Stage(step);
  const maskId = 150, tmpId = 151, linkId = 150, linkId2 = 151; // 临时节点的 id 接在这一课的 102 / 141 后面，别和 97 / 98 撞
  wf.nodes.push({ id: tmpId, type: 'SaveImage', pos: [2400, 380], size: [270, 58], flags: {}, mode: 0, inputs: [{ localized_name: '图片', name: 'images', type: 'IMAGE', link: viaMask ? linkId2 : linkId }, { localized_name: '文件名前缀', name: 'filename_prefix', type: 'STRING', widget: { name: 'filename_prefix' }, link: null }], outputs: [{ localized_name: 'images', name: 'images', type: 'IMAGE', links: null }], properties: {}, widgets_values: [prefix] });
  if (viaMask) {
    wf.nodes.push({ id: maskId, type: 'MaskToImage', pos: [2100, 380], size: [270, 26], flags: {}, mode: 0, inputs: [{ localized_name: '遮罩', name: 'mask', type: 'MASK', link: linkId }], outputs: [{ localized_name: '图像', name: 'IMAGE', type: 'IMAGE', links: null }], properties: { 'Node name for S&R': 'MaskToImage' } });
    wf.links.push([linkId, fromId, fromSlot, maskId, 0, 'MASK'], [linkId2, maskId, 0, tmpId, 0, 'IMAGE']);
  } else wf.links.push([linkId, fromId, fromSlot, tmpId, 0, 'IMAGE']);
  wf.last_node_id = tmpId; wf.last_link_id = linkId2;
  await stage(page, wf, l6Tab);
  await setView(page, L6_VIEW);
  await settle(page, VP[0] - 150, VP[1] - 80);
  const run = await clickRun(page);
  const entry = await waitHistory(run.before, 5 * 60 * 1000);
  const re = new RegExp(`^${prefix.split('/').pop()}_\\d+_\\.png$`);
  const outs = outputFiles(entry).filter((f) => f.subfolder.replace(/\\/g, '/') === 'Anima' && re.test(f.filename));
  if (outs.length !== 1) throw new Error(`临时 保存图像（${prefix}）应该出一张，history 里是 ${JSON.stringify(outs.map((f) => f.filename))}`);
  const local = join(OUTPUT_DIR, 'Anima', outs[0].filename);
  const buf = readFileSync(local);
  const texts = pngTexts(buf);
  l6Deferred.push(local); l6Products.push(`Anima/${outs[0].filename}`);
  console.log(`\n  ${outs[0].filename}（${pngSize(buf).width}×${pngSize(buf).height}）来自临时 保存图像（${viaMask ? '经 MaskToImage，' : ''}${prefix}）`);
  return { buf, texts, file: outs[0].filename, local, api: texts.prompt ? JSON.parse(texts.prompt) : null };
}
/** 两张 1024² 左右拼（原图 | 遮罩 / 原图 | Painter 的图，格子间 24 px 深色缝，照 03-05 sideBySide 的办法但不缩放），存 figures-out/<id>/（嵌 after 那张的 prompt / workflow） */
async function pairResultL6(outId, left, right, texts) {
  const composite = await stitchH([left, right], 24);
  saveResult(outId, composite, texts);
  console.log(`\n  ${outId}：${pngSize(composite).width}×${pngSize(composite).height}（左 ${pngSize(left).width}×${pngSize(left).height}，右 ${pngSize(right).width}×${pngSize(right).height}）`);
  return composite;
}
/** 遮罩外的像素差（直接跑票 33 的 figures-out/coldrun/l6xx/maskdiff33.mjs：遮罩先模糊 8 再阈值当「膨胀 16」；返回它打印的那一行） */
function maskDiffL6(after, mask) {
  const r = spawnSync('node', [join(L6XX_DIR, 'maskdiff33.mjs'), join(INPUT_DIR, 'L0_00001_.png'), after, mask, '16'], { encoding: 'utf8', cwd: ROOT });
  const line = (r.stdout || '').trim().split('\n').at(-1) || '';
  if (r.status !== 0 || !/遮罩外/.test(line)) throw new Error(`maskdiff33.mjs 没跑成：${r.stderr || line}`);
  console.log(`\n  遮罩外像素差（maskdiff33.mjs，膨胀 16）：${line}`);
  return line;
}
/** 第 41 / 65 步：鼠标放到 图像对比 的图上左右挪（真实鼠标移动，竖线跟到鼠标下）。不重新载入工作流（载入会丢掉刚出的图）：只把 图像对比 摆到视口中间放大到 100% */
async function compareHoverL6(page, id, [fx, fy] = [0.5, 0.3]) {
  await hideOverlays(page, 1500);
  await centerOnG(page, [COMPARE_ID], { scale: 1, vw: VP, shift: [0, 0] });
  await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(COMPARE_ID)}, img: P.domRect('[data-node-id="${COMPARE_ID}"] img'), canvas: P.domRect('[data-node-id="${COMPARE_ID}"] canvas') })`);
  const box = r.img?.w ? r.img : r.canvas;
  if (!box?.w) throw new Error('图像对比 里没有图（要先运行一次）');
  await page.mouse('mouseMoved', box.x + box.w * (fx + 0.05), box.y + box.h * (fy + 0.02)); await sleep(300);
  await page.mouse('mouseMoved', box.x + box.w * (fx - 0.02), box.y + box.h * (fy + 0.02)); await sleep(400);
  await page.mouse('mouseMoved', box.x + box.w * fx, box.y + box.h * fy); await sleep(600);
  await page.call('nextFrame');
  return shot(page, l4lCrop(r.n, { pad: 60, minW: 900, minH: 500 }, VP), id, [pin(box.x + box.w * fx, box.y + box.h * fy - 36, '①', C.amber)]);
}
/** 第 40 / 64 步：运行之后 预览遮罩 里那张图的近景（不重新载入工作流） */
async function maskPreviewShotL6(page, id) {
  await hideOverlays(page, 1500);
  await centerOnG(page, [MASKPREVIEW_ID, GROW_ID], { scale: 1, vw: VP, shift: [0, 0] });
  await page.call('nextFrame');
  await page.parkMouse(1500, 950); await page.call('nextFrame');
  const r = await rects(page, `({ n: ${N(MASKPREVIEW_ID)}, img: P.domRect('[data-node-id="${MASKPREVIEW_ID}"] img'), grow: ${N(GROW_ID)} })`);
  if (!r.img?.w) throw new Error('预览遮罩 里没有图（运行之后才有）');
  return shot(page, l4lCrop(r.n, { pad: 60, minW: 600, minH: 400 }, VP), id, []);
}
// ---- 实验记录本（04-02 的两张是逐张累积的：先补上 04-01 的 17 行 + 3 条基线（labL5），再「生成扫描」其它变量 两行 + 结论，再加今日基线）----
const LAB_FILE_L6 = 'Anima/L6_face ~ L6_umbrella';
const LAB_VALUES_L6 = '路线 B 换表情 · grow 8 / 6 · Base 30 / 4\n路线 A 加物件 · Turbo 8 / 1 · strength 0.65';
const LAB_RESULTS_L6 = ['嘴张开、眼睛没变、没涂的看不出变化', '出伞、整图重画'];
async function labL6(page, upto) {
  await openSite(page);
  await labL5(page, 84);
  const st0 = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length })`);
  if (st0.rows !== 17 || st0.baselines !== 3) throw new Error(`补完 04-01 记录本应该是 17 行 + 3 条基线：${JSON.stringify(st0)}`);
  const fill = async (row, { purpose, res, file, conclusion }) => {
    const tr = `.lab-table tbody tr:nth-child(${row})`;
    await typeInto(page, `${tr} input[aria-label="目的"]`, purpose);
    await typeInto(page, `${tr} input[aria-label="分辨率"]`, res);
    await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, file);
    if (conclusion != null) await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, conclusion);
  };
  await scrollToToolbar(page);
  console.log('\n  「生成扫描」按钮：' + JSON.stringify(await page.evaluate(`(() => { const P = window.__shot; const sc = document.querySelector('.lab-scan'); return { hasP: !!P, scrollY: window.scrollY, btns: [...sc.querySelectorAll('button, a')].filter((e) => /^生成扫描/.test((e.innerText || '').trim())).map((b) => { const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { tag: b.tagName, text: (b.innerText || '').replace(/\\s+/g, ' '), r: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], hit: el ? el.tagName + '.' + String(el.className).slice(0, 30) + ' ' + (el.innerText || '').trim().slice(0, 16) : 'none', inBtn: el ? b.contains(el) : false }; }) }; })()`)));
  await labScan(page, 'other', LAB_VALUES_L6);
  for (let i = 0; i < 2; i++) await fill(18 + i, { purpose: '重绘', res: '1024', file: LAB_FILE_L6, conclusion: upto >= 66 ? LAB_RESULTS_L6[i] : null });
  if (upto >= 67) {
    await scrollToToolbar(page);
    const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
    await page.click(b.btn.x, b.btn.y);
    await sleep(600);
    const tr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(4)';
    for (const [label, v] of [['模型 / LoRA', 'base-v1.0'], ['采样器 / 调度器', 'euler / simple'], ['cfg', '4'], ['steps', '30'], ['denoise', '1'], ['复盘', 'LLLite inpainting-v2；路线 B GrowMask 8 / grow 6，denoise 1；路线 A Turbo，strength 0.65']]) await typeInto(page, `${tr} input[aria-label="${label}"]`, v);
  }
  await page.evaluate(`document.activeElement?.blur?.(); true`);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' '), last: [...document.querySelectorAll('.lab-table tbody tr')].slice(17).map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')), baselines2: [...document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr')].map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value).join(' | ')) })`);
  console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}\n  新两行：${st.last.join('\n          ')}\n  今日基线：${st.baselines2.at(-1)}`);
  if (st.rows !== 19 || st.baselines !== (upto >= 67 ? 4 : 3)) throw new Error(`实验记录本的行数不对（${st.rows} 行、${st.baselines} 条基线，应 19 / ${upto >= 67 ? 4 : 3}）`);
  if (upto >= 67 && st.findings.some((f) => /error|warn/.test(f))) throw new Error(`实验记录本写完今日基线还有提醒：${st.findings.join(' | ')}`);
  if (upto >= 66 && upto < 67 && st.findings.some((f) => /error|warn/.test(f) && !/今日基线/.test(f))) throw new Error(`实验记录本写完结论还有提醒：${st.findings.join(' | ')}`);
  return st;
}

// ---------- 主流程 ----------
const args = process.argv.slice(2);
if (args.includes('--dump-wf')) { console.log(JSON.stringify(hiresWorkflow(), null, 1)); process.exit(0); }
if (args.includes('--list')) {
  for (const id of Object.keys(FIGURES)) console.log(`${id.padEnd(22)} ${FIGURES[id].needsDesktop ? '（要 Desktop 调试端口）' : ''}${FIGURES[id].site ? '（站点页面）' : ''}`);
  process.exit(0);
}
const onlyArg = args.find((a) => a === '--only' || a.startsWith('--only='));
const only = new Set((onlyArg ? (onlyArg === '--only' ? args[args.indexOf(onlyArg) + 1] : onlyArg.slice(7)) : '').split(',').filter(Boolean));
for (const id of only) if (!FIGURES[id]) die(`没有这张图：${id}（--list 看有哪些）`);
const ids = Object.keys(FIGURES).filter((id) => !only.size || only.has(id));
if (!ids.length) die('没有要拍的图');

mkdirSync(OUT, { recursive: true });
// 调试：起无头 Chrome、打开前端、注入辅助函数，然后在页面里跑这段 async 函数体，打印返回值
const evalAt = args.indexOf('--eval');
if (evalAt >= 0) {
  const file = args[evalAt + 1];
  if (!file || !existsSync(file)) die('--eval 要给一个脚本文件');
  const port = await freePort(9333);
  await launchChrome(port, 1600, 1000);
  const page = await connectPage(port);
  try {
    try { await fresh(page, [1600, 1000]); } catch (e) { console.error('（fresh 没收拾干净，--eval 照常继续）' + e.message); }
    if (DEBUG) page.pipeConsole();
    const code = readFileSync(file, 'utf8');
    console.log(JSON.stringify(await page.evaluate(`(async () => { const P = window.__shot; ${code}\n})()`), null, 1));
  } finally {
    page.close();
    await closeBrowser(port);
  }
  process.exit(0);
}
// 调试（Node 侧）：--run <file.mjs> 起无头 Chrome、fresh()，再把 { page, fresh, stage, rects, shot, closeUp, cropAround, union, sleep, … } 交给这个模块的默认导出
// async (ctx) => {}。要 CDP 原生输入（拖、点、按键）的探测用它；只跑页面脚本的用 --eval
const runAt = args.indexOf('--run');
if (runAt >= 0) {
  const file = args[runAt + 1];
  if (!file || !existsSync(file)) die('--run 要给一个 .mjs 文件');
  const port = await freePort(9333);
  await launchChrome(port, 1600, 1000);
  const page = await connectPage(port);
  try {
    await fresh(page, [1600, 1000]);
    if (DEBUG) page.pipeConsole();
    const mod = await import(file.startsWith('/') ? `file://${file}` : file);
    const out = await mod.default({ page, fresh, stage, rects, shot, closeUp, cropAround, union, flatten, sleep, N, W, S, pin, pinBeside, rowPin, dotPin, label, C, VP, VP_WIDE, VP_L2, DRY, DEBUG });
    if (out != null) console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
  } finally {
    page.close();
    await closeBrowser(port);
  }
  process.exit(0);
}

const manifest = { generatedAt: new Date().toISOString(), comfyui: COMFY, dpr: DPR, figures: {} };
const serverBefore = await snapshotServer();

async function shoot(id, page) {
  process.stdout.write(`${id.padEnd(22)} … `);
  const t0 = Date.now();
  try {
    // before：fresh() 重新打开页面之前要做的事（如开始拦截 /object_info）；after：收尾（撤掉拦截）
    if (FIGURES[id].before) await FIGURES[id].before(page);
    if (FIGURES[id].fresh) await fresh(page, FIGURES[id].viewport);
    else { await page.viewport(...FIGURES[id].viewport, FIGURES[id].dpr); await page.call('resetUi'); }
    const out = await FIGURES[id].run(page);
    const files = Buffer.isBuffer(out) ? { [id]: out } : { [id]: out.png, ...out.extra };
    for (const [name, png] of Object.entries(files)) writeFileSync(join(OUT, `${name}.png`), png);
    manifest.figures[id] = { viewport: FIGURES[id].viewport, bytes: files[id].length, seconds: +((Date.now() - t0) / 1000).toFixed(1), ...(Buffer.isBuffer(out) ? {} : { extra: Object.keys(out.extra || {}) }), ...(out?.same == null ? {} : { matchesSetupFirst: out.same }), ...(out?.compare == null ? {} : { compare: out.compare }) };
    console.log(`✅ ${(files[id].length / 1024).toFixed(0)} KB，${((Date.now() - t0) / 1000).toFixed(1)} s${Buffer.isBuffer(out) ? '' : `，另存 ${Object.keys(out.extra || {}).join(', ') || '无'}`}`);
  } catch (e) {
    console.log(`❌ ${e.message}`);
    if (process.env.SHOT_STACK) console.log(e.stack);
    manifest.figures[id] = { error: e.message };
    process.exitCode = 1;
  } finally {
    if (FIGURES[id].after) await FIGURES[id].after(page).catch((e) => console.log(`  （after 钩子出错：${e.message}）`));
  }
}

const browserIds = ids.filter((id) => !FIGURES[id].needsDesktop);
const desktopIds = ids.filter((id) => FIGURES[id].needsDesktop);

// 1) 无头 Chrome 里的那些
if (browserIds.length) {
  const vp0 = FIGURES[browserIds[0]].viewport;
  const port = await freePort(9333);
  await launchChrome(port, ...vp0);
  const page = await connectPage(port);
  try {
    await page.viewport(...vp0);
    await ensureApp(page);
    if (DEBUG) { page.pipeConsole(); await page.evaluate(`window.__shotDebug = ${DEBUG_LEVEL}`); }
    const frontend = await page.evaluate(`window.__COMFYUI_FRONTEND_VERSION__`);
    console.log(`前端 ${frontend}，Chrome 调试端口 ${port}`);
    manifest.frontend = frontend;
    for (const id of browserIds) {
      try { await ensureApp(page); } catch (e) {
        // 页面没响应多半是被 beforeunload 挡住了（上一张留下了带未保存改动的标签页）：换一个标签页重来
        console.log(`${id.padEnd(22)} … 页面没响应（${e.message}），换一个标签页重来`);
        try { await reattachPage(page, `${COMFY}/`, FIGURES[id].viewport); await ensureApp(page); } catch (e2) { console.log(`${id.padEnd(22)} … ❌ ${e2.message}`); manifest.figures[id] = { error: e2.message }; process.exitCode = 1; continue; }
      }
      await shoot(id, page);
    }
  } finally {
    page.close();
    await closeBrowser(port);
  }
}

// 2) Desktop 里的那些：连已有的调试端口，用 Desktop 当前窗口
for (const id of desktopIds) {
  if (!DESKTOP_CDP) {
    console.log(`${id.padEnd(22)} … 跳过：需要 DESKTOP_CDP=<端口>（Comfy Desktop 带 --remote-debugging-port=<端口> 启动）`);
    manifest.figures[id] = { skipped: 'no DESKTOP_CDP' };
    continue;
  }
  let page;
  try {
    const list = await (await fetch(`http://127.0.0.1:${DESKTOP_CDP}/json/list`)).json();
    const target = list.find((t) => t.type === 'page' && /8188|127\.0\.0\.1|localhost|index\.html/i.test(t.url));
    if (!target) throw new Error(`端口 ${DESKTOP_CDP} 上没有 ComfyUI 页面：${list.map((t) => t.url).join(' | ')}`);
    page = new Page(target.webSocketDebuggerUrl);
    await page.connect();
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    // 每次都重新注入：上一次没跑完留下的可能是坏的
    await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
    await page.call('resetUi');
    await shoot(id, page);
  } catch (e) {
    console.log(`${id.padEnd(22)} … ❌ ${e.message}`);
    manifest.figures[id] = { error: e.message };
    process.exitCode = 1;
  } finally {
    // 这是用户自己的窗口：把临时藏掉的面板恢复、撤掉视口仿真，再断开
    try { await page?.call('resetUi'); } catch { /* 页面已经不在了就算了 */ }
    try { await page?.send('Emulation.clearDeviceMetricsOverride'); } catch { /* 同上 */ }
    page?.close();
  }
}
const prev = existsSync(join(OUT, 'manifest.json')) ? JSON.parse(readFileSync(join(OUT, 'manifest.json'), 'utf8')) : { figures: {} };
// 服务端状态与开跑前比对：设置、workflows/、subgraphs/ 都不该被截图改动
const serverAfter = await snapshotServer();
const serverChanged = Object.keys(serverBefore).filter((k) => JSON.stringify(serverBefore[k]) !== JSON.stringify(serverAfter[k]));
if (serverChanged.length) { console.log(`⚠ 服务端状态变了：${serverChanged.join(', ')}`); process.exitCode = 1; }
else console.log('服务端设置、workflows/、subgraphs/ 与开跑前一致');
if (l1Products.length || l2Products.length || l3Products.length || l3lProducts.length || t2tProducts.length || l4Products.length || l4lProducts.length || l5Products.length || l6Products.length) console.log(`真出图的产物（都已删）：${[...new Set([...l1Products, ...l2Products, ...l3Products, ...l3lProducts, ...t2tProducts, ...l4Products, ...l4lProducts, ...l5Products, ...l6Products])].join(', ')}`);
// 03-04 / 03-05 / 04-01 / 04-02 的真出图产物整批跑完再删（见 l4RunShot / l4lRunShot / l5RunShot / l6RunShot）
for (const local of [...l4Deferred, ...l4lDeferred, ...l5Deferred, ...l6Deferred]) await removeProduct(local);
const queueNow = await (await fetch(`${COMFY}/queue`)).json();
if (queueNow.queue_running.length || queueNow.queue_pending.length) { console.log('⚠ 队列不空'); process.exitCode = 1; }
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ ...manifest, serverBefore, serverAfter, serverUnchanged: !serverChanged.length, figures: { ...prev.figures, ...manifest.figures } }, null, 2));
