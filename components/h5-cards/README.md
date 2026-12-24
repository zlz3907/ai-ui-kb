# 流行风格卡片组件库（`components/h5-cards/` · 18 套）

本目录收录 **18 套零依赖单文件 H5 Cards 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **01** | `01-glassmorphism-immersive.html` | **毛玻璃沉浸卡片**<br>Glassmorphism Immersive | `spatial-glass` | 暗色专属 | 音视频/播客、空间天气、旅行氛围 | 3D 指针微光倾斜、声波律动切换 |
| **02** | `02-editorial-magazine.html` | **杂志编辑风卡片**<br>Editorial Magazine | `swiss-editorial` | 明暗双态 | 深度专栏、艺术展览、设计周刊 | 书签丝带收藏、CSS Grid 平滑摘录抽屉 |
| **03** | `03-bento-grid.html` | **轻便当盒 Bento 卡片**<br>Light Bento Grid | `apple-bento` | 明暗双态 | AI 效率看板、健康周报、个人主页 | 同心圆角网格、KPI 进度环联动 |
| **04** | `04-soft-ceramic.html` | **轻浮雕陶瓷卡片**<br>Soft Ceramic / Clay | `expressive-craft` | 明暗双态 | 智能家居硬件、氛围灯/香薰、冥想工具 | 外凸/内凹双向光源浮雕、陶瓷滑块实时调光 |
| **05** | `05-skeuomorphic-ticket.html` | **拟物锯齿票券卡片**<br>Skeuomorphic Perforated Ticket | `expressive-craft` | 明暗双态 | 演出/展览电子票、登机牌、核销优惠券 | 半圆撕票缺口 & 锯齿底边、点击核销盖红章 |
| **06** | `06-obsidian-gold-vip.html` | **曜石黑金会员卡片**<br>Obsidian Black-Gold VIP | `expressive-craft` | 暗色专属 | 黑卡会员权益、高客单订阅、金融资产卡 | 3D 金属镜面扫光、正反面 3D 翻转核验码 |
| **07** | `07-neo-brutalist-interactive.html` | **新粗野撞色互动卡片**<br>Neo-Brutalist Interactive | `expressive-craft` | 明暗双态 | 潮玩联名活动、互动投票 PK、Z世代营销弹窗 | 硬阴影机械按压闭合、撞色投票柱状条 |
| **08** | `08-pricing-tier-switch-card.html` | **月付/年付平滑切换定价对比卡**<br>Billing Cycle Pricing Tier Cards | `stripe-fintech` | 明暗双态 | SaaS 产品官网定价页、企业级席位订阅升级弹窗、API 套餐与算力分级选购 | 月付/年付滑动胶囊切换与 20% 优惠角标、价格数字平滑补间过渡 |
| **09** | `09-kpi-delta-spark-card.html` | **高信噪比 KPI 指标与迷你趋势卡组**<br>High-Signal KPI Primitive Card Set | `fey-dark-terminal` | 明暗双态 | 高管驾驶舱顶部指标栏、BI 经营健康度摘要、财务与云成本监控台 | 7 天 / 30 天 / 本季度统计周期联动切换、迷你折线 Sparkline 路径动态重绘 |
| **10** | `10-corporate-virtual-card.html` | **企业虚拟金融卡与限额管控卡（Ramp/Mercury 风）**<br>Corporate Virtual Card & Spend Controls | `stripe-fintech` | 明暗双态 | 企业差旅与采购虚拟卡管理、FinTech 费控与额度审批、云账单专用卡与安全冻结 | 一键显隐完整卡号与 CVV 安全码、卡号快捷复制与状态反馈 |
| **11** | `11-changelog-release-card.html` | **产品更新日志与版本时间线卡（Linear Changelog）**<br>Linear-Style Changelog Release Card | `swiss-editorial` | 明暗双态 | SaaS 产品 Changelog 发布页、应用内「最新更新」弹窗卡片、研发版本交付里程碑周报 | 版本标签切换与分类筛选（全部 / NEW / IMPROVED / FIXED）、可展开提交记录与技术变更明细 |
| **12** | `12-integration-plugin-card.html` | **插件市场与三方集成配置卡**<br>Integration Marketplace & Sync Cards | `linear-minimal` | 明暗双态 | SaaS 应用市场与连接器目录、企业微信/GitHub/Slack 集成中心、数据管道数据源接入开关 | 实时关键词搜索过滤与状态筛选（全部/已连接/未接入）、一键连接/断开与同步状态灯实时联动 |
| **13** | `13-document-contract-preview.html` | **合同与报告文件资产预览卡**<br>Document & Contract Asset Preview Card | `swiss-editorial` | 明暗双态 | 法务电子合同签章归档、企业财务审计 PDF 报告预览、审批流附件资产卡 | 高精矢量 SVG 缩略页与电子印章联动展示、修订版本切换（v3.2 终稿 / v3.1 法务修订） |
| **14** | `14-testimonial-metric-case-card.html` | **客户证言与量化成效编辑风卡片**<br>Editorial Testimonial & ROI Metric Card | `swiss-editorial` | 明暗双态 | B2B SaaS 客户成功案例背书、官网首屏 ROI 转化证言、解决方案落地成果展示 | 多客户案例标签平滑切换（星云数科 / 零界智造 / 云启金融）、大字号等宽 ROI 量化指标交叉淡入刷新 |
| **CD-15** | `15-saas-landing-hero-bento.html` | **非对称工程风产品首屏与交互预览**<br>Asymmetric Product Hero & Live Preview | `linear-minimal` | 明暗双态 | 开发者工具与组件库官网首屏、B2B SaaS 产品发布页分栏 Hero、带可操作沙盒的技术平台着陆页 | 左文右沙盒非对称布局，含一键复制 CLI 命令条、右侧实时预览窗口支持表格密度、令牌色板、对比度门禁三页签与方向键切换 |
| **CD-16** | `16-feature-comparison-faq-matrix.html` | **版本功能对比矩阵与 FAQ 手风琴**<br>Feature Comparison Matrix & FAQ Accordion | `linear-minimal` | 明暗双态 | SaaS 定价页多版本权益对比矩阵、售前与采购常见问题可搜索手风琴、企业版选型与合规能力评审表 | 月付/年付 (-20%) 实时切换并同步更新表头套餐报价、分组功能矩阵支持「仅看差异」过滤与显示项实时计数 |
| **CD-17** | `17-executive-okr-quarter-card.html` | **高管季度 OKR 进度与信心度卡片**<br>Executive Quarter OKR & Confidence Card | `swiss-editorial` | 明暗双态 | 高管经营周报与季度 OKR 进度复盘卡、部门目标达成率与信心度红黄绿跟踪、管理层快速 Check-in 进度微调卡片 | 切换 2026 Q4 / Q3 目标周期并实时更新 SVG 环形达成率、点击各 KR 信心度徽标在「正常 / 关注 / 风险」间循环切换 |
| **CD-18** | `18-sla-uptime-commitment-card.html` | **企业级 SLA 可用性承诺与赔付卡**<br>Enterprise SLA Uptime & Credit Guarantee Card | `stripe-fintech` | 明暗双态 | B2B SaaS 企业版采购与安全评审页 SLA 承诺展示、云服务与支付网关可用性等级与月度抵扣赔付说明、合同附件与定价对比页中透明化 P1 响应时限 | 在标准版、企业版与金融专享三档 SLA 等级间切换、实时刷新可用性目标、月度允许中断与 P1 响应时限三联指标 |

---

## 与 Design Tokens 的映射关系

每套卡片虽为单文件零依赖实现，但其配色、圆角、阴影与动效曲线均与 [`../../tokens/tokens.css`](../../tokens/tokens.css) 保持同源：
- 语义表面与排版：`--kb-bg` / `--kb-card` / `--kb-text` / `--kb-border` / `--kb-font-sans` / `--kb-font-serif`
- 毛玻璃：`--kb-glass-surface` / `--kb-glass-filter` / `--kb-shadow-glass`
- 轻陶瓷 / 曜石黑金 / 新粗野：使用独立 `skin.*` 主题变量与同心圆角阶梯
