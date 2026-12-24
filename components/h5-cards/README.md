# H5 流行卡片组件库 & 场景选型指南

本目录收录 **7 套零依赖单文件 H5 流行卡片**。每个文件均内联完整 HTML / CSS / 原生 JS / SVG，可直接离线双击打开、嵌入任意 WebView，或作为参考范本投喂给 **Cursor / Claude / Gemini** 生成同风格业务组件。

> 提示：所有卡片均支持 `?embed=1` 参数，用于在 `iframe` 画廊中以紧凑模式嵌入展示。

---

## 场景选型矩阵（Scenario Selection Matrix）

| 编号 | 文件名 | 风格名称 | 核心视觉特征 | 最佳适用业务场景 | 关键交互能力 |
| --- | --- | --- | --- | --- | --- |
| **01** | `01-glassmorphism-immersive.html` | **毛玻璃沉浸**<br>Glassmorphism Immersive | 深色极光环境光、磨砂模糊 + 饱和度提亮、顶边高光描边、`@supports` 兜底 | 音视频/播客播放、空间天气、旅行目的地、夜游活动头图 | 3D 指针微光倾斜、声波律动开关、收藏弹性动效 |
| **02** | `02-editorial-magazine.html` | **杂志编辑风**<br>Editorial Magazine | 温润米白纸感、1px 纯黑结构细线、高对比衬线标题、朱红点缀 | 深度阅读专栏、艺术展导览、设计周刊、品牌故事页 | 书签丝带收藏、平滑网格摘要抽屉展开 |
| **03** | `03-bento-grid.html` | **轻便当盒 Bento**<br>Light Bento Grid | 极简冷白底 + 同心圆角模块网格、数据可视化环图与折线 | AI 效率看板、健康数据周报、个人主页、多维指标卡片 | 进度环动态更新、心流模式切换、7 日打卡状态点选 |
| **04** | `04-soft-ceramic.html` | **轻浮雕陶瓷**<br>Soft Ceramic | 暖灰釉面、双向光源外凸/内凹柔和投影、温润物理控件 | 智能家居硬件、香薰/氛围灯 H5、冥想计时、极简工具 | 陶瓷外凸切内凹开关、亮度滑块实时驱动光晕 |
| **05** | `05-skeuomorphic-ticket.html` | **拟物锯齿票券**<br>Skeuomorphic Ticket | 两侧半圆撕票缺口、虚线撕裂线、锯齿底边、矢量条形码 | 演出/展览电子票、登机牌、优惠核销券、线下沙龙入场证 | 点击核销盖红章 + 副券物理微撕动画（支持重置） |
| **06** | `06-obsidian-gold-vip.html` | **曜石黑金会员**<br>Obsidian Black-Gold VIP | 拉丝暗金碳纤质感、香槟金箔渐变排版、金属芯片 SVG | 黑卡会员权益、高客单订阅付费、私享俱乐部、资产卡 | 3D 金属镜面扫光倾斜 + 正反面 3D 翻转核验码 |
| **07** | `07-neo-brutalist-interactive.html` | **新粗野撞色互动**<br>Neo-Brutalist Interactive | 酸性青柠/电光粉高饱和撞色、2.5px 纯黑描边、硬偏移投影 | 潮玩联名、互动投票 PK、Z世代营销弹窗、裂变活动 | 硬阴影机械按压闭合、投票柱状条展开与贴纸弹跳 |
| **15** | `15-saas-landing-hero-bento.html` | **产品官网 Hero 首屏与信任背书**<br>SaaS Landing Hero & Trust Strip | Clean Linear 居中大标题、双 CTA、SVG 伙伴带与三栏 Bento | SaaS 产品官网、开源项目发布页、品牌指标首屏 | 公告胶囊与双 CTA 交互、4 家信任标志带、三列 Bento 能力卡 |
| **16** | `16-feature-comparison-faq-matrix.html` | **版本功能对比矩阵与 FAQ 手风琴**<br>Feature Comparison Matrix & FAQ | 推荐档位高亮列、细线矩阵表、旋转加号手风琴 | SaaS 定价对比页、售前 FAQ、企业采购方案评审 | 矩阵/FAQ 双页签、「仅看差异」过滤、可访问手风琴展开与横向滚动 |

---

## 快速决策树（给设计师与 AI 参考）

- **需要营造「沉浸氛围 / 视听情绪」？** → 选 `01-glassmorphism-immersive`
- **内容以「文字阅读 / 审美调性」为核心？** → 选 `02-editorial-magazine`
- **一屏要呈现「3~5 个异构数据指标」且不显杂乱？** → 选 `03-bento-grid`
- **面向「硬件控制 / 居家疗愈 / 物理手感」？** → 选 `04-soft-ceramic`
- **涉及「凭证 / 入场 / 核销 / 优惠券」？** → 选 `05-skeuomorphic-ticket`
- **强调「尊贵感 / 付费转化 / 会员身份」？** → 选 `06-obsidian-gold-vip`
- **追求「强点击欲望 / 社交媒体传播 / 互动投票」？** → 选 `07-neo-brutalist-interactive`

---

## 与 Design Tokens 的映射关系

每套卡片虽为单文件零依赖实现，但其配色、圆角、阴影与动效曲线均与 [`../../tokens/tokens.css`](../../tokens/tokens.css) 保持同源：
- 毛玻璃：`--kb-glass-surface` / `--kb-glass-filter` / `--kb-shadow-glass`
- 杂志风：`--kb-surface-canvas-warm` / `--kb-font-serif` / `--kb-accent-vermilion`
- Bento：`--kb-radius-lg` + `--kb-radius-md`（同心圆角） / `--kb-shadow-md`
- 轻陶瓷：`--kb-surface-canvas-ceramic` / `--kb-shadow-ceramic-outset` / `--kb-shadow-ceramic-inset`
- 曜石黑金：`--kb-surface-obsidian` / `--kb-accent-gold` / `--kb-shadow-obsidian-gold`
- 新粗野：`--kb-accent-acid-lime` / `--kb-ink-brutal` / `--kb-shadow-brutal-md`
