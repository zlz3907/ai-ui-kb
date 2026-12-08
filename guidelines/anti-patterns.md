# AI 写移动端 H5 的 8 大反面教材（Do / Don't 对照规范）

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
