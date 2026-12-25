# AI 写前端与 H5 界面的 11 大反面教材（Do / Don't 对照规范）

> 大模型在无约束状态下生成 H5 UI，极易产出「廉价塑料感 Demo」。本规范用正反对照明确**严禁项（DON'T）**与**推荐项（DO）**，建议直接挂载给 Cursor / Claude / Gemini 作为生成前自检底线。

---

## 1. 盒中盒 / 卡片套卡片（Card-in-Card Fatigue）

- **❌ DON'T**：页面外层先包一层圆角阴影大卡片，里面又塞 3 个带圆角阴影的小卡片，小卡片里再套灰色圆角框，层次杂乱且浪费移动端宝贵宽度。
- **✅ DO**：同一视觉单元最多 **2 层容器**；外层用背景底色或 `1px` 细线分区，仅在最关键的交互焦点处给 1 层 Elevation 阴影，严格遵守同心圆角：`innerRadius = outerRadius - padding`。

## 2. 塑料感默认蓝紫渐变 + 杂乱重阴影

- **❌ DON'T**：无脑写 `background: linear-gradient(135deg, #667eea, #764ba2)` 配 `box-shadow: 0 10px 30px rgba(0,0,0,0.4)`，所有页面长得一模一样。
- **✅ DO**：每次任务仅锁定 **1 种视觉流派**（如温润纸感杂志风、冷白 Bento、暖釉轻陶瓷、拉丝黑金、硬描边新粗野），所有色值与阴影统一引用 [`tokens/tokens.css`](../tokens/tokens.css) 中的 `--kb-*` 变量。

## 3. 只写 `:active` 导致滑动误触闪烁 & 灰色点击框

- **❌ DON'T**：
  ```css
  .card:active { transform: scale(0.95); } /* 手指上下滚页面也会疯狂闪缩，且 iOS 出现灰色矩形框 */
  ```
- **✅ DO**：禁用系统灰框并接入 Pointer 移动距离判定（移动超过 `8px` 判定为滚动意图，立即取消 `.is-pressed`），直接复用 [`adapters/headless/interactions.js`](../adapters/headless/interactions.js) 的 `createTactilePress()`。

## 4. 裸写 `backdrop-filter` 缺少 Safari 前缀与兜底底色

- **❌ DON'T**：
  ```css
  .glass { background: rgba(255,255,255,0.1); backdrop-filter: blur(16px); }
  /* 低端 WebView 不支持时文字直接糊在背景上看不清；Safari 缺少 -webkit 前缀或圆角溢出 */
  ```
- **✅ DO**：先写高可读半实底作为降级默认，再用 `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` 渐进开启 `blur() saturate(180%)`，并加 `isolation: isolate; transform: translateZ(0);`。

## 5. 移动端热区过小 & 忽视底部安全区

- **❌ DON'T**：关闭按钮 `×` 只有 `16×16px` 难以点中；底部操作栏直接 `bottom: 0; padding: 12px;` 被 iPhone 底部 Home Indicator 遮挡。
- **✅ DO**：所有可点击控件热区 `≥ 44×44px`；全屏高度用 `100dvh`；贴底按钮/抽屉必须预留 `padding-bottom: calc(16px + env(safe-area-inset-bottom))`。

## 6. 动态数字、倒计时、百分比抖动

- **❌ DON'T**：倒计时、Token 速度、金额使用默认比例字体，数字 `1` 与 `8` 宽度不同导致整行文字左右疯狂抖动。
- **✅ DO**：一切动态数值强制开启 `font-variant-numeric: tabular-nums;`（或直接加 `.kb-tabular` 类）。

## 7. 只做桌面 Hover 交互，手机上完全不可达

- **❌ DON'T**：把核心操作按钮或详情藏在 `:hover` 下，手机端用户根本点不到或卡在悬停态。
- **✅ DO**：所有核心交互必须基于 Click / Tap / Pointer 拖拽可达；3D 微光倾斜等装饰动效作为渐进增强，并始终编写 `@media (prefers-reduced-motion: reduce)` 降级。

## 8. 依赖脆弱外链图床与重型 CDN

- **❌ DON'T**：在 Demo 或知识库范本里写死易失效的随机图床 URL 或阻塞渲染的第三方字体/脚本 CDN，断网直接裂图白屏。
- **✅ DO**：基准组件使用**零依赖单文件 HTML + CSS 质感层 + 精细内联 SVG + 优雅系统字体栈**，保证离线双击即呈现完整视觉。

## 9. 文字溢出容器边界与换行后元素错位（Overflow & Wrap-Alignment）

这是把组件放进真实业务数据时最容易翻车的一类细节问题，必须作为硬规范写死：

- **❌ DON'T**：
  - Flex/Grid 子项漏写 `min-width: 0`，导致长标题、长编号或 URL 把卡片横向撑破；
  - 用 `.row > div { flex: 1 }` 这类宽泛子选择器把右侧 `.actions` 按钮组也拖进 50/50 均分，导致窄屏（`375px`）下按钮被挤出边界，尤其葡萄牙语/西班牙语长文案或 Linux 字体下直接触发横向滚动条；
  - 筛选栏 `.seg-group` / 卡片头不写 `flex-wrap: wrap`，且左侧标题漏写 `ellipsis` / 右侧计数漏写 `flex-shrink: 0`，内容增长时彼此撞车；
  - 固定条带列数（如写死 `repeat(4, 1fr)`）去装动态数量色阶或指标卡，增删 1 项就多出一行孤立碎片；
  - 写 `outline: none;` 抹掉键盘焦点环，或展示页手写近似阴影/动画时长与 `tokens.css` 脱节。
- **✅ DO**：
  1. **防横向撑破铁律**：所有 CSS Grid 轨道使用 `minmax(0, 1fr)`；承载动态文字、`<pre>` 或长 URL 的 Flex/Grid 子容器必加 `min-width: 0` 与 `overflow-wrap: anywhere`（代码块配 `overflow-x: auto`）。
  2. **选择器精准避让 + 375px 多语言冗余**：弹性文本行只对第一个文本块设 `.row > div:first-child { min-width: 0; flex: 1 1 200px; }`，在 `max-width: 640px` 放开为 `100%` 并允许操作按钮组 `flex-wrap: wrap`，为多语言膨胀（+30%–50%）与跨系统字宽差异留足余量。
  3. **动态列数用 CSS 变量参数化**：色阶卡、徽章条等按实际条数注入 `style="--n: <count>;"` 并用 `grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr))` 单行等分，永不手动写死列数。
  4. **按钮与状态徽章防变形**：所有单行按钮、Tag、状态胶囊、图标容器统一加 `white-space: nowrap; flex-shrink: 0;`；多按钮筛选栏统一加 `flex-wrap: wrap`。
  5. **长文本截断与折行分级**：
     - 顶栏标题、卡片副标题、编号、文件名：单行截断（`.kb-truncate`：`white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`）；
     - 卡片摘要与列表主标题：限 2 行（`.kb-clamp-2` + `overflow-wrap: anywhere`）；
     - 正文说明：允许安全折行（`.kb-safe-wrap`）。
  6. **同排卡片顶线与底线双对齐 + 可见焦点**：Grid 同行卡片保持默认 `align-items: stretch`，`<button>` 卡片使用 `.kb-card-btn`，底部信息加 `margin-top: auto`，变量名/英文禁止 `word-break: break-all`；交互边界对比度 `>= 3:1`（WCAG `1.4.11`）且全局保留 `:focus-visible`（WCAG `2.4.7`），展示页实时读取 `var(--kb-*)` 绝不手写副本。

## 10. 用原生 `<button>` 做多行卡片/格子未重置浏览器默认样式

为了无障碍和键盘焦点，语义上确实应该优先用 `<button>` 做可点卡片，但必须清除浏览器的 4 个默认样式坑：

- **❌ DON'T**：直接 `<button class="grid-cell">...</button>` 只写 `padding` 和 `border`，导致同行里文字少的格子被浏览器默认垂直居中压下去，标题顶线参差不齐。
- **✅ DO**：所有多行 `<button>` 卡片/单元格/列表项统一套用 [`.kb-card-btn`](../tokens/tokens.css) 规范重置：
  ```css
  .kb-card-btn {
    appearance: none;
    font: inherit;
    color: inherit;
    text-align: left;
    display: flex;
    flex-direction: column;
    justify-content: flex-start; /* 关键：彻底覆盖原生 button 默认垂直居中 */
    align-items: stretch;
    min-width: 0;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  ```

## 11. 裸写原生 `<select>` 未重置外观（箭头贴边 / 文字上飘 / 原生黑框）

在 macOS Chrome、Safari 及 Electron / 内置 WebView 中，给原生 `<select>` 直接加自定义 `height`、`border-radius` 或 `padding` 却不重置外观，会出现 3 个高频破相问题：

- **❌ DON'T**：
  - 直接写 `select { height: 32px; padding: 0 12px; border-radius: 8px; }` 漏写 `appearance: none`，导致内置 `⌄` 箭头无视右内边距死贴边框（右距仅 3–4px，左右严重失衡），或在 macOS WebView 下文字上飘、底部留一大截空白；
  - 用 `background: var(--surface)` 简写覆盖已设好的自定义下拉箭头；
  - 在高审美工具栏或暗黑主题下依赖原生 `<select>` 展开弹层，导致点开出现直角黑框系统菜单。
- **✅ DO**：
  1. **轻量表单场景**：统一套用 [`.kb-select`](../tokens/tokens.css) 原语（`-webkit-appearance: none; appearance: none; line-height: 1.2; padding-right: 30px;` + 明暗双态内联 SVG `background-image` 箭头，焦点/激活态只改 `background-color` 不改 `background` 简写）：
     ```css
     .kb-select {
       -webkit-appearance: none;
       appearance: none;
       line-height: 1.2;
       padding: 0 30px 0 10px;
       background-color: var(--kb-card);
       background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E");
       background-repeat: no-repeat;
       background-position: right 10px center;
       background-size: 12px 12px;
     }
     ```
  2. **高质感筛选栏 / 暗黑驾驶舱 / 桌面工具栏**：优先使用**自绘圆角浮层 Select**（触发按钮 + 悬浮 `role="listbox"` 菜单，支持圆角阴影、悬停态、当前项勾选图标、明暗双态与 `Escape` 关闭，范本见 `DV-27` / `FM-2`）。

## 12. 去 AI 感与精品完成度红线（Anti-AI-Slop & Boutique Craft Gate）

> `ai-ui-kb` 只收口能直接投入生产评审与交付的**精品组件**，严禁堆砌「一眼像大模型生成的模板 Demo」。新增或重塑任意组件均须通过以下底线：

- **❌ DON'T**：
  - 居中发光绿点公告胶囊 + 居中大标题 + 对称三列均分指标卡（`99.98% / <18ms`）的廉价 AI 落地页套路；
  - 无节制套用默认蓝紫主色（`#4f46e5` / `#6366f1`）和大面积渐变晕染，导致组件墙视觉撞脸；
  - 反复出现 `Lumina / 星曜 / 北辰 / 青川 / Nexus / Acme` 等一眼假的品牌占位词或真实个人姓名；
  - 在工具栏、按钮、状态提示、功能列表中混用原生系统 Emoji（`🖥 🤖 🔒 🔔 🖼 🌐 📄 📐 📎 🎙 🎉 🖨` 等，社交互动表情表态类组件除外）；
  - 假交互（点击发送只拼一行静态提示文本）、玩具级简笔画 SVG（圆角灰块+圆圈）、缺少键盘导航/ARIA/`prefers-reduced-motion`。
- **✅ DO**：
  1. **克制中性墨水骨架**：默认以中性黑白灰 + `1px` 细线和微弱表面色阶构建秩序，主色与语义色仅用于关键交互焦点与真实状态信号。
  2. **真实业务语境与数据密度**：使用可信的行业实体、编号与字段（参考 `DV-25` / `DV-27` / `CD-15` / `AI-19`），所有动态指标启用 `tabular-nums`。
  3. **统一线宽单色 SVG 图标**：所有 UI 操作图标与装饰图腾使用 `stroke="currentColor"` 的精细内联 SVG，确保明暗双态与高 DPI 锐利一致。
  4. **完整状态机与工程可拆性**：覆盖空态/加载/禁用/错误/撤销或重置，提供完整键盘支持（`Arrow` / `Enter` / `Escape`）、语义 ARIA 属性与 `@media (prefers-reduced-motion: reduce)` 降级。
  5. **自动化门禁守底**：上述红线由 [`scripts/audit.mjs`](../scripts/audit.mjs) 长期强制执行（零假公司名、零工具栏 Emoji、零个人姓名、最新批次必含 `prefers-reduced-motion` 与 ARIA）。

## 13. 拒绝十年前旧后台风 — 2027 桌面端建筑感极简美学准则（Anti-2016-Admin & 2027 Desktop Craft）

> `ai-ui-kb` 面向的是 **2027 年桌面端与企业级应用审美**（参考 Linear / Raycast / Attio / Arc / Cron 的建筑感克制秩序），严禁滑回 2016 年「蓝按钮满屏 + 厚重彩底标签 + 到处是边框输入框」的传统后台风格：

- **❌ DON'T（十年前旧后台特征）**：
  - 满屏高饱和皇家蓝主按钮（`#1d4ed8` / `#2563eb`）叠加蓝灰底（`#eef1f5`），视觉廉价且喧宾夺主；
  - 高彩度底色 + 彩色边框的状态标签（粉红框/草绿框/鹅黄框满表乱飞）；
  - 表单与表格单元格内铺满 `#cbd5e1` 硬边框输入框，视觉噪音极高；
  - 缺乏桌面端应用完整生命周期（只有一张主表，缺少冷启动动画、登录与账套接入、消息收件箱与实时浮窗通知）。
- **✅ DO（2027 建筑感极简桌面美学）**：
  1. **Ink-First 主按钮（曜石黑 / 瓷白墨色）**：浅色用曜石黑实底（`#111318` + 顶部 `1px` 内高光），深色用高对比瓷白实底（`#f4f5f7` + `#0b0d12` 墨字，对比度 `> 15:1`）。品牌色仅作为**聚焦环、`2px` 激活指示线或极细进度光束**出现。
  2. **色阶递进 + 镜面顶边（Tonal Layering + Specular Rim）**：用瓷灰画布（`#f7f7f8`）/ 曜石暗底（`#090a0d`）与微弱明度差区分层级；暗色浮层统一附带 `inset 0 1px 0 rgba(255,255,255,0.06)` 顶部微光边，取代脏重黑阴影。
  3. **悬停显框（Borderless-Until-Hover）**：主表头采用凹陷无框底（`var(--subtle)`），表格内可编辑数字/文本默认零边框透明，仅在 `:hover` / `:focus-visible` 时浮现精密边框，大幅提升高密度台账的呼吸感。
  4. **静默状态圆点 + 触感键帽（Quiet Dot Pills & Keycaps）**：状态标签统一使用中性底 + 细发丝边框 + `6px` 语义圆点；高频操作搭配 `<kbd>` 键帽（如 `⌘K` / `⌘S` / `↵`）。
  5. **完整桌面应用生命周期**：桌面 ERP / SaaS 方案必须成套提供 **冷启动动画（`FX-22`）→ 账套登录接入（`ST-19`）→ 无边框多页签主壳层（`TPL-22`）→ 主从录单（`FM-27`）→ 消息收件箱与实时浮窗（`OV-21`）→ 批量导入校验（`OV-19`）→ 单据套打预览（`OV-20`）**。
