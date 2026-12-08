# 潮流微交互与动效组件（`components/motion-fx/`）

汲取 **Aceternity UI、Magic UI、React Bits 与 Apple Liquid Glass 2.0** 的高频潮流交互灵感，全部以**零依赖原生 HTML / CSS3 / JS** 高保真实现，内置 60fps 合成属性约束与 `prefers-reduced-motion` 无障碍降级。

| 编号 | 文件名 | 组件名称 | 灵感流派 | 核心动效与物理机制 |
| --- | --- | --- | --- | --- |
| **FX-01** | `01-spotlight-bento-cards.html` | **聚光灯近场微光 Bento** | Aceternity / Linear | 共享指针坐标同时点亮相邻卡片 1px 发光边框与内聚光 |
| **FX-02** | `02-command-palette-k.html` | **命令面板 `⌘K` 全能搜索** | Raycast / shadcn | 模糊检索 + `↑/↓/Enter` 键盘路由 + AI 自然语言意图兜底 |
| **FX-03** | `03-kinetic-number-ticker.html` | **机械滚轮数字计数器** | Magic UI / Stripe | 逐位纵轴滚轮弹簧减速翻页（错峰延迟、无水平抖动） |
| **FX-04** | `04-liquid-glass-control.html` | **液态玻璃 2.0 空间控制岛** | Apple Liquid Glass | 多层高折射玻璃 + 指针动态光晕高光 + `@supports` 兜底 |
| **FX-05** | `05-blur-text-animated-list.html` | **文字模糊渐显 & 弹性动态流** | React Bits + Magic UI | 逐词 `blur(8px) → 0` 锐利上浮 + 顶部弹性挤入事件流 |
| **FX-06** | `06-swipe-card-deck.html` | **3D 堆叠手势切卡** | Apple Wallet / Motion | Pointer 左右跟手倾角拖拽 + 阈值飞出循环 + `pan-y` 防冲突 |
