---
name: ai-ui-kb
description: >-
  Personal high-craft Visual & UI Knowledge Base and Project UI-Kit Architect skill
  (zlz3907/ai-ui-kb, v3.3 · 212 curated demos with 5-dimension Industry/Audience/Platform/Density/Aesthetic taxonomy & DevExpress-grade ERP Power Grid suite). Use whenever: (1) the user asks to
  select/recommend a tailored set of UI components & ecosystem libraries for a project
  from one sentence of requirements ("帮我选一套适合这个项目的组件库"), or (2) designing,
  generating, or refactoring BI dashboards, executive cockpits, DevExpress-grade ERP power grids/trees/filter editors, full-spectrum
  forms/date-pickers, editors/code canvases, commerce/billing flows, collab/kanban tools,
  mobile H5 gestures, AI-native workflows, controls, overlays, navigation, or system states
  in Vue 3 + Tailwind v4, React + Tailwind, or Vanilla with full Light/Dark theme support.
---

# ai-ui-kb — Visual Consensus & Project UI-Kit Architect Skill (v3.3 · 212 Demos · 5-Dim Taxonomy)

This skill connects any coding session to the user's curated open-source visual knowledge base (**`zlz3907/ai-ui-kb`**, local path `/Users/zhonglizhi/workspace/ai-ui-kb`, remote `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/`).

## Source of Truth Files
- **Structured Selection Manifest (212 Demos + 5-Dim Taxonomy)**: `registry.json` — includes top-level `taxonomy` dictionary (`industries`, `audiences`, `platforms`, `density`, `aesthetics`) and every component/template carries `industries[]`, `audiences[]`, `platforms[]`, `density`, normalized `aesthetic`, `bestFor`, `avoidWhen`, `pairsWith`, `reusableParts`, `themeSupport` (`dual` | `dark-only`), `scenarios`, `tokens`, and `interactions`.
- **Curated External Ecosystem Standards**: `guidelines/ecosystem-standards.md` (Icons: Tabler / Lucide / Phosphor / Iconify; Headless Tables: TanStack Table v8; Forms & Primitives: Reka UI / Radix / Zod; Charts: Inline SVG / ECharts; Motion).
- **W3C DTCG Design Tokens**: `tokens/tokens.css` & `tokens/design-tokens.json`.
- **10 Mandatory Anti-Patterns**: `guidelines/anti-patterns.md`.
- **Master AI Index**: `llms.txt`.

---

## Mode A: One-Sentence Project UI-Kit Architect (一句话选型 → 生成项目专属组件库)

Trigger this mode whenever the user describes a project's domain/goals and asks you to pick suitable components or assemble a project-specific UI kit:

1. **Inspect `registry.json` (`taxonomy` + items) & `guidelines/ecosystem-standards.md`** (read locally from `/Users/zhonglizhi/workspace/ai-ui-kb/` when available; otherwise fetch from GitHub raw).
2. **Lock the 5-Dimension Taxonomy Profile FIRST (Zero Cross-Industry Mismatch)**:
   - **`industries`**: `fintech` | `enterprise-erp` | `ai-devtools` | `industrial-ops` | `commerce` | `collab-saas` | `consumer-media` | `universal`
   - **`audiences`**: `executive` | `operator` | `developer` | `employee` | `consumer`
   - **`platforms`**: `desktop` | `mobile-h5` | `wecom` | `cockpit`
   - **`density`**: `high` | `medium` | `editorial`
   - **`aesthetic`**: `linear-minimal` | `stripe-fintech` | `swiss-editorial` | `fey-dark-terminal` | `braun-industrial` | `apple-bento` | `spatial-glass` | `expressive-craft`
3. **Filter & Assemble Strictly From the Matched Pool**:
   - Lock **1 Dominant Aesthetic** and **1–2 Flagship Blueprints (`TPL-1..TPL-14`)** matching the locked 5-dim profile whose `bestFor` fits and whose `avoidWhen` is NOT violated.
   - Pick **6–10 Complementary Components** leveraging `pairsWith` and `reusableParts` across core functional slots: **Forms (`FM-1..22`)**, **Tables & Data-Viz (`DV-1..24`)**, **Controls (`CT-1..14`)**, **Overlays (`OV-1..12`)**, **Navigation (`NV-1..12`)**, **System States (`ST-1..12`)**, **Editors (`ED-1..12`)**, **Commerce (`CM-1..12`)**, **Collab (`CL-1..12`)**, **Mobile H5 (`MB-1..10`)**, **AI (`AI-1..18`)**, and **Motion/Cards (`FX-1..20`, `01..14`)**.
   - Attach curated **Ecosystem Standards** (1 Icon library + stroke-width rule, Headless Table/Form/Primitive engine, Chart strategy).
4. **Output a Concise Project UI-Kit Proposal** (starting with the locked 5-dim profile) + ready-to-run `npx github:zlz3907/ai-ui-kb init --stack ...` & `add <codes...> --snippet --with-tokens` commands; once approved, bootstrap the project's local component library immediately.

---

## Mode B: Complete v3.3 Catalog Map (212 Zero-Dependency CI-Verified Demos)

### 15 Flagship Full-Page Blueprints (`templates/TPL-1..TPL-15`)
- **`TPL-1`**: Fey 精密暗夜金融终端驾驶舱 (`fey-financial-cockpit.html`, dark-only)
- **`TPL-2`**: 德系工业精密仪器驾驶舱 (`industrial-telemetry-cockpit.html`, Braun × Teenage Engineering, dual)
- **`TPL-3`**: 瑞士金融年报 · What-If 经营沙盘 (`swiss-editorial-bi-sandbox.html`, dual)
- **`TPL-4`**: 苹果空间非对称 Bento 综合驾驶舱 (`spatial-bento-cockpit.html`, dual)
- **`TPL-5`**: Linear 极简研发迭代与工单指挥台 (`linear-sprint-workspace.html`, dual)
- **`TPL-6`**: Stripe 风格订阅营收与账单财务中台 (`stripe-revenue-billing-hub.html`, dual)
- **`TPL-7`**: Vercel 风格发布流水线与边缘可观测台 (`vercel-deploy-observability.html`, dual)
- **`TPL-8`**: Attio 风格高定大客商机与成交管道看板 (`attio-crm-deal-pipeline.html`, dual)
- **`TPL-9`**: 故障应急与 SLA 战情指挥室 (`warroom-sla-incident-cockpit.html`, dark-only)
- **`TPL-10`**: Mercury 风格多账户企业司库与大额拨付台 (`mercury-treasury-accounts.html`, dual)
- **`TPL-11`**: Notion × Craft 极简知识库文档工作台 (`notion-knowledge-wiki.html`, dual)
- **`TPL-12`**: Grafana × Datadog 极客级实时指标观测台 (`grafana-metrics-explorer.html`, dark-only)
- **`TPL-13`**: PostHog 风格产品增长漏斗与留存工作台 (`posthog-product-analytics.html`, dual)
- **`TPL-14`**: Raycast × Arc AI 桌面指令启动中枢 (`raycast-ai-command-hub.html`, dark-only)
- **`TPL-15`**: 现代高密度 ERP 单据与多维分组工作台 (`erp-power-grid-workbench.html`, DevExpress XtraGrid 现代重构, dual)

### 13 Deep Component Categories (197 Demos)
- **表单与日期输入 (`components/h5-forms/` · `FM-1..23`)**: 呼吸表单、多选 Combobox、金额/Textarea/OTP、Radio/Checkbox/Select/上传、日期范围选择器、行内双击即改、银行卡/税号掩码、国际区号手机、色彩 Token 选择器、Cron 定时构建器、`@成员 /指令` 编辑器、多步骤 Wizard、手写电子签批公章、多级级联选择器、时段预约矩阵、URL Slug & KV 构造器、双向穿梭权限选择、跨时区日期时间联动、AND/OR 规则查询构造器、图片比例裁剪框、智能地址粘贴拆分、金融 KYC 实名步进、**16 运算符树状嵌套高级筛选编辑器 (`FM-23` Filter Editor)**。
- **表格与数据可视化 (`components/data-viz/` · `DV-1..26`)**: 部署拓扑、智能数据表、GPU 监控、行内编辑透视表、ERP 批处理审批表、树形层级预算表、固定首列财务账单、方案差异对比矩阵、转化漏斗图、同期群留存热力阵、雷达能力对比图、资金流向桑基图、里程碑甘特图、实时终端日志流、Stephen Few 子弹图、矩形树图、金融 K 线 OHLC、箱线分位分布、堆叠面积 100% 占比、弧形遥测仪表组、网格区域气泡地图、相关性系数热力矩阵、高密度 Sparkline 墙、耗时分布直方图与 SLA 门禁线、**DevExpress 风格拖拽分组/同值合并/动态汇总超级表 (`DV-25`)**、**高密度紧凑型会计科目与分类树 (`DV-26`)**。
- **动效按钮与微控件 (`components/h5-controls/` · `CT-1..14`)**: 流光/变形按钮、长按防误触/步进器/Split/LED、一键复制变形、双滑块直方图调节器、德系旋转旋钮、Speed Dial FAB、表态点赞胶囊、物理键帽工具条、视图密度多态切换、NPS 满意度量表、可中止异步进度按钮、条件筛选栏重置、高危输入解锁按钮、磁吸微光 CTA。
- **流行风格卡片 (`components/h5-cards/` · `01..14`)**: 毛玻璃、杂志编辑、轻 Bento、陶瓷浮雕、锯齿票券、曜石黑金、新粗野、定价对比卡、KPI 迷你趋势卡组、企业虚拟金融卡、更新日志卡、插件集成市场卡、合同文件预览卡、客户证言 ROI 案例卡。
- **潮流微交互与动效 (`components/motion-fx/` · `FX-1..20`)**: 聚光灯 Bento、⌘K 命令面板、滚轮数字、液态玻璃 2.0、BlurText 动态流、3D 堆叠切卡、双轨无缝跑马灯、macOS 磁吸 Dock、字符解码动效、弹簧手风琴、优化前后拖拽对比幕布、阅读进度与吸顶目录、多人协同光标、光束脉冲流向图、指针聚光灯描边网格、液态弹簧胶囊切换、等轴测架构分层栈、机械翻页里程表、阻尼下拉刷新容器、杂志级动态排版遮罩切入。
- **AI 专属组件 (`components/h5-ai/` · `AI-1..18`)**: 流式思考与引用、多模态语音输入、流光骨架过渡、多 Agent 审批看板、Diff 逐块采纳审阅、工具调用链路追踪、大模型参数调控、划词悬浮润色条、双模型盲测竞技场、对话与 Artifact 双栏、Prompt 模板填空库、置信度与安全护栏卡、上下文 Token 预算分段条、多智能体 Swarm 拓扑图、RAG 行内角标与溯源切片、实时语音声波球、BM25+Vector 混合检索权重台、模型评测评分卡与回归门禁。
- **手势弹层与反馈 (`components/h5-overlays/` · `OV-1..12`)**: 阻尼底部抽屉、毛玻璃动作面板、灵动岛通知、玻璃右键菜单/Popover/弹窗、Sonner 堆叠通知栈、聚光灯新手指引、右侧详情抽屉、快捷键速查弹窗、消息通知铃铛浮层、实体悬停预览卡、公告维护横幅、底部悬浮批量操作条。
- **导航与布局容器 (`components/h5-navigation/` · `NV-1..12`)**: 安全区悬浮 Dock、滚动折叠磨砂顶栏、弹簧胶囊 TabBar、Linear 可折叠侧边栏、省略下拉面包屑、审批流时间轴 Stepper、拖拽分栏调节器、智能页码分页条、多租户工作空间切换、树形文件浏览器、60 日可用性状态条、移动二级吸顶筛选。
- **系统态与管理原语 (`components/h5-states/` · `ST-1..12`)**: 零结果空态套件、编辑风 403/404/500 页、多版式骨架屏切换、Passkey/企微 SSO 登录、操作审计动态流、RBAC 权限矩阵、API 密钥脱敏管理、Webhook 投递与重放、配额计费水位仪、接入进度清单、头像叠层在线态、离线同步状态胶囊。
- **编辑器与代码画布 (`components/h5-editors/` · `ED-1..12`)**: Markdown 实时分栏、多语言代码块与 Diff、JSON 折叠树检视与路径复制、轻量 SQL 工作台、公式变量表达式沙盒、自动化节点流画布、文档行内批注与解决流、CSV 粘贴列映射导入、邮件模板块级编排、正则实时匹配实验室、Notion 块级斜杠编辑器、数据模型 Schema 设计器。
- **计费交易与财资 (`components/h5-commerce/` · `CM-1..12`)**: 席位阶梯报价计算器、套餐升级按天折算、Stripe 风格收银台、物流履约全链路追踪、多币种资金钱包与即期换汇、瑞士风电子发票预览、支付方式账户管理、按量阶梯费率模拟、嵌入式购物车满减条、退款争议仲裁卡、License 密钥与设备绑定、优惠券叠算核销选择。
- **协同办公与看板 (`components/h5-collab/` · `CL-1..12`)**: 紧凑型敏捷看板泳道、团队周日程排班冲突、协同讨论串与已读回执、会议纪要待办拆解、OKR 置信度对齐树、团队投票决策卡、审批待办队列收件箱、共享文件资产库、Linear 工单快速分诊行、异步站会打卡流、排期负荷率矩阵、需求池投票路线图。
- **移动 H5 原生手势 (`components/h5-mobile/` · `MB-1..10`)**: 惯性滑动决策卡叠、iOS/企微底部操作菜单、通讯录 A-Z 吸顶索引、悬浮胶囊底栏与中置键、语音波形气泡与转文字、分段进度轮播故事卡、金融级 6 位 PIN 安全键盘、移动端多维筛选抽屉、吸底合算明细展开条、长按触觉预览悬浮菜单。

---

## Non-Negotiable Quality Guardrails
1. **Zero AI Slop**: Never default to purple-blue neon gradients, card-in-card shadow fatigue, or glowing sci-fi radar rings.
2. **W3C DTCG Tokens & Dual Theme**: Reuse `--kb-*` variables (`tokens/tokens.css`) and always provide native Light + Dark theme adaptation unless explicitly building a `dark-only` signature cockpit.
3. **Zero Overflow & Alignment Bugs (`anti-patterns.md` #9–#10)**: `minmax(0, 1fr)` on Grid tracks, `min-width: 0` on text flex wrappers, `white-space: nowrap; flex-shrink: 0` on buttons/badges, `.kb-card-btn` on multi-line `<button>` cards.
4. **Mobile Ergonomics**: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `>= 44px` hit targets, `tabular-nums`, `100dvh`, `env(safe-area-inset-bottom)`, pointer scroll-cancel (`> 8px`), Safari `-webkit-backdrop-filter` + `@supports` fallback, and `prefers-reduced-motion`.
