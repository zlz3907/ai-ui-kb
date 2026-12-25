# 潮流微交互与动效组件库（`components/motion-fx/` · 22 套）

本目录收录 **22 套零依赖单文件 Trending Motion & FX 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **FX-1** | `01-spotlight-bento-cards.html` | **聚光灯近场微光 Bento**<br>Spotlight Proximity Glow | `fey-dark-terminal` | 暗色专属 | SaaS 核心特性展区、AI 产品能力矩阵、暗黑仪表盘功能入口 | 跨卡片近场指针追踪（同时点亮相邻卡片 1px 发光边框与内部径向聚光灯）、rAF 合帧节流指针更新 |
| **FX-2** | `02-command-palette-k.html` | **命令面板 ⌘K 全能搜索**<br>Command Palette & Omni-Search | `linear-minimal` | 明暗双态 | ERP 快捷指令、SaaS 全局搜索、AI 意图路由 | 实时模糊检索、键盘 ↑/↓/Enter 导航 |
| **FX-3** | `03-kinetic-number-ticker.html` | **机械滚轮数字计数器**<br>Kinetic Rolling Number Ticker | `linear-minimal` | 明暗双态 | 实时 QPS/交易额、AI 调用量统计、增长指标卡片 | 逐位纵轴滚轮翻页、位序错峰弹簧减速 |
| **FX-4** | `04-liquid-glass-control.html` | **液态玻璃 2.0 空间控制岛**<br>Liquid Glass 2.0 Spatial Pill | `spatial-glass` | 暗色专属 | 空间氛围控制台、悬浮 AI 工具岛、高定视觉展示 | 多层液态折射高光、指针动态边缘反色 |
| **FX-5** | `05-blur-text-animated-list.html` | **文字模糊渐显与弹性动态流**<br>BlurText + Staggered Animated List | `linear-minimal` | 明暗双态 | 产品发布标题、AI 实时事件流、告警动态通知 | 逐词去模糊上浮入场、顶部弹性挤入消息流 |
| **FX-6** | `06-swipe-card-deck.html` | **3D 堆叠手势切卡**<br>Stacked Swipeable Card Deck | `apple-bento` | 明暗双态 | 移动 H5 推荐流、每日 AI 简报卡、新手引导与卡包 | Pointer 左右倾角拖拽、超 85px 飞出循环 |
| **FX-7** | `07-infinite-smooth-marquee.html` | **丝滑无缝双轨跑马灯与悬停缓停条**<br>Infinite Dual-Track Smooth Marquee | `linear-minimal` | 明暗双态 | 企业客户 Logo 墙、实时生态集成与能力流、SaaS 官网信任背书带 | 双轨反向无缝 CSS 位移循环、边缘 Alpha 渐隐遮罩 |
| **FX-8** | `08-macos-magnifying-dock.html` | **物理磁吸放大悬浮 Dock（macOS 风格）**<br>macOS Magnifying Magnetic Dock | `apple-bento` | 明暗双态 | 桌面端效率工作台底部栏、创意工具画布浮层切换器、多应用快速切换导航 | 基于指针距离的余弦钟形曲线物理缩放、悬浮 Tooltip 胶囊提示 |
| **FX-9** | `09-text-scramble-decoder.html` | **赛博矩阵字符解码与动态切词动效**<br>Monospace Text Scramble Decoder | `linear-minimal` | 明暗双态 | 开发者工具 Hero 标语、AI 推理状态切换、安全加密与密钥校验反馈 | 等宽逐字解密锁定动效、多条短语预设一键切换 |
| **FX-10** | `10-elastic-morph-accordion.html` | **弹簧平滑展开手风琴与单/多选切换**<br>Elastic Grid Morph Accordion | `linear-minimal` | 明暗双态 | 定价页 FAQ 常见问题、企业权限与配置分组折叠、帮助中心条款说明 | CSS Grid 0fr 到 1fr 无卡顿动态高度展开、加号图标 45 度阻尼旋转 |
| **FX-11** | `11-before-after-compare-slider.html` | **拖拽对比幕布（优化前 vs 优化后）**<br>Before & After UI Comparison Slider | `linear-minimal` | 明暗双态 | UI 重构前后视觉对比、设计系统收益展示、AI 图像/文档增强前后对照 | 指针拖拽竖向幕布分界线（鼠标/触屏）、快捷键 0% / 50% / 100% 定位 |
| **FX-12** | `12-scroll-reading-toc-progress.html` | **滚动联动阅读进度条与吸顶目录高亮**<br>Scroll-Linked Reading Progress & Sticky TOC | `swiss-editorial` | 明暗双态 | 技术文档与 RFC 长文阅读、设计系统规范手册、产品更新博客与帮助中心 | 顶部极细阅读进度条实时联动、章节滚动位置自动高亮目录项 |
| **FX-13** | `13-multiplayer-cursor-presence.html` | **多人实时协同光标与选区呼吸动效**<br>Multiplayer Cursor Presence & Pins | `linear-minimal` | 明暗双态 | 在线白板与多人协作文档、设计稿评审打点批注、多角色工作流实时编辑态 | 多协作者命名光标平滑路径巡航、聚焦协作者头像筛选与选区呼吸高亮 |
| **FX-14** | `14-animated-beam-pipeline.html` | **光束脉冲多源汇聚流向图（Magic UI Beam）**<br>Animated Multi-Source Beam Pipeline | `fey-dark-terminal` | 暗色专属 | AI Agent 数据汇聚架构图、多源 ETL 与实时风控链路、企业中台事件总线展示 | 多路 SVG 贝塞尔光束脉冲动画、正向汇聚 / 反向溯源流向切换 |
| **FX-15** | `15-magnetic-spotlight-grid.html` | **指针径向聚光灯描边网格**<br>Magnetic Spotlight Grid | `fey-dark-terminal` | 暗色专属 | SaaS 官网 2x2 核心能力矩阵微光描边、暗色 Bento 卡片指针径向聚光反馈、移动端点击聚光锚定与自动巡光演示 | 移动指针驱动 --mx / --my 实时照亮相邻卡片 1px 描边与表层漫反射、移动端支持点击任意卡片将聚光焦点锚定至该卡中心 |
| **FX-16** | `16-liquid-morph-pill-tabs.html` | **液态弹簧滑块胶囊切换组**<br>Liquid Morph Pill Tabs | `apple-bento` | 明暗双态 | 设置页不定宽胶囊 Tab 连续变形滑块、仪表盘视图与时间粒度切换条、支持键盘左右方向键的高响应分段导航 | 点击任意不定宽标签驱动弹簧胶囊平滑变形宽度与位置、内容面板按切换方向同步滑入过渡 |
| **FX-17** | `17-isometric-layered-stack.html` | **等轴测架构分层展开卡片栈**<br>Isometric Layered Stack | `swiss-editorial` | 明暗双态 | 设计系统 Tokens → Primitives → Patterns → Templates 四层架构图、云平台基础设施到应用层的等轴测交互拆解、技术文档或产品发布页的分层结构透视舞台 | 点击展开/收起按钮平滑调节四层等轴测卡片的 Z 轴层间距、点击任意架构层使其高亮上浮并在下方检视面板展示职责与产物 |
| **FX-18** | `18-split-flap-odometer.html` | **机械翻页数字里程与状态跳牌**<br>Split-Flap Odometer | `braun-industrial` | 暗色专属 | 实时吞吐量与活跃会话机械翻页里程表、部署流水线与网关运行状态字母跳牌、工业设计风格监控终端核心数字看板 | 点击递增按钮触发逐位翻页机械跳动并累加 KPI 计数、点击随机跳牌快速切换数值与 6 位状态词 |
| **FX-19** | `19-elastic-pull-refresh.html` | **物理阻尼下拉刷新列表容器**<br>Elastic Pull-to-Refresh | `apple-bento` | 明暗双态 | 移动端动态流阻尼下拉与环形进度指示器、收件箱/通知中心新条目拉取注入反馈、触控与桌面鼠标双支持的轻量列表容器 | 在列表区域按住向下拖拽体验指数橡皮筋阻尼拉伸与环形进度同步填充、拉过阈值松手触发模拟刷新并在顶部插入一条最新时间戳动态 |
| **FX-20** | `20-kinetic-type-mask-reveal.html` | **杂志级动态排版遮罩切入舞台**<br>Kinetic Type Mask Reveal | `swiss-editorial` | 明暗双态 | 瑞士排版风格 Hero 标题逐行遮罩切入、动效曲线（Crisp / Snappy / Editorial）实时对比调校、配合细线标尺同步展开的编辑级首屏舞台 | 切换 Crisp / Snappy / Editorial 三档缓动与错峰节拍即时重播动效、点击 Replay 按钮重新触发多行裁切切入与细线展开 |
| **FX-21** | `21-interactive-metric-comparison-bars.html` | **弹性双态性能基准对比动效卡**<br>Kinetic Benchmark Comparison Bars | `braun-industrial` | 明暗双态 | 产品官网性能基准对比与技术选型展示、框架渲染耗时 / TTFT / 包体积多维度动画演示、工业克制风格的可重播指标横条组件 | 在「冷启动耗时 / 万行表格渲染 / 首字节 TTFT / 产物体积」四组基准间切换、点击「重播动效」将柱状条归零并以阻尼曲线重新展开 |
| **FX-22** | `22-desktop-app-launch-splash.html` | **桌面端应用冷启动动画与模块预热屏**<br>2027 Desktop App Launch Splash & Boot Sequence | `linear-minimal` | 明暗双态 | 桌面端客户端冷启动品牌矢量绘制与激光细线进度扫光、可视化展示密钥校验、账套同步、索引预热与套打服务挂载耗时、弱网断连重试恢复状态及极简图标闪屏模式切换 | 点击重播冷启动动画触发完整的四阶段时序预热与矢量绘制动画、点击模拟弱网恢复演示重连退避与平滑恢复完成状态 |
