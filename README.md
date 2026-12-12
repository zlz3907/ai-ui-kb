<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-wordmark-zh-dark.svg" />
    <img src="./assets/logo-wordmark-zh-light.svg" alt="AUK 傲刻" width="272" height="60" />
  </picture>
</p>

# AUK 傲刻 · AI 视觉与 UI 知识库

<p align="center">
  <strong>中文 | <a href="./README.en.md">🇺🇸 English README</a></strong><br/><br/>
  <strong>专治「AI 写界面塑料感 &amp; 触控粗糙」的开源视觉与动效知识库（v3.4 · 212 套零凑数精选 · 中英双语工作台 &amp; Skill · 5 维行业标签 · DevExpress 级 ERP 套件 · Repo: <code>ai-ui-kb</code>）</strong><br/>
  <em>AUK (ai-ui-kb) — AI-Native Visual &amp; UI Knowledge Base &amp; Project UI-Kit Selector · Bilingual EN / 中文 Workbench, Agent Skill &amp; CLI · 212 Dual-Theme Zero-Dependency Demos</em>
</p>

<p align="center">
  <a href="https://zlz3907.github.io/ai-ui-kb/?lang=zh">🌐 中文工作台</a> ·
  <a href="https://zlz3907.github.io/ai-ui-kb/?lang=en">🌐 English Workbench</a> ·
  <a href="./llms.txt">🤖 llms.txt</a> ·
  <a href="./skills/ai-ui-kb/SKILL.md">⚡ Agent Skill</a> ·
  <a href="./guidelines/anti-patterns.md">🚫 反面教材</a> ·
  <a href="https://zlz3907.github.io/ai-ui-kb/#brand">🪶 品牌与标志规范</a> ·
  <a href="./TRADEMARKS.md">⚖️ 品牌版权政策</a>
</p>

---

## 核心亮点

- **212 套零依赖单文件精选范本（全量明暗双态 + 无头 Chrome 多断点质检）**：拒绝廉价换色凑数，每一套均为独立高频 UI/交互原型——覆盖 **W3C DTCG 2025.10 Design Tokens** + **生态标准推荐** + **表格与数据可视化 26（DV-1~26，含 DevExpress 级拖拽分组/汇总/合并表与紧凑科目树）** + **表单与日期输入 23（FM-1~23，含 16 运算符树状 Filter Editor）** + **潮流微交互与动效 20（FX-1~20）** + **AI 专属组件 18（AI-1~18）** + **流行风格卡片 14（01~14）** + **动效按钮与微控件 14（CT-1~14）** + **手势弹层与反馈 12（OV-1~12）** + **导航与布局容器 12（NV-1~12）** + **系统态与管理原语 12（ST-1~12）** + **编辑器与代码画布 12（ED-1~12）** + **计费交易与财资 12（CM-1~12）** + **协同办公与看板 12（CL-1~12）** + **移动 H5 原生手势 10（MB-1~10）** + **15 套旗舰整页模板（含 `TPL-15` 现代高密度 ERP 单据与多维分组工作台）**。
- **5 维行业/受众受控标签体系 & 一句话项目选型**：`registry.json` 内置 **行业领域（8 类）× 受众角色（5 类）× 终端形态（4 类）× 信息密度（3 类）× 视觉流派（8 类）** 标准标签字典及每套组件的 `bestFor / avoidWhen / pairsWith / reusableParts`，支持展墙多维秒筛、CLI `--industry / --audience / --platform` 精准过滤与全局 Agent Skill 一句话选型。
- **5 层可扩展信息架构**：由 [`registry.json`](./registry.json) 数据驱动，在线工作台支持「去盒化展墙 + 单焦点纯净画布 + 375px 手机真机框 + 一键剥离 `html/body` 纯片段复制」。
- **Core-First + Thin Adapters**：原生 HTML/CSS3/JS 为唯一视觉真理，同时附带 **Tailwind CSS（v3 / v4）**、**Headless ESM/TS 原语** 与 **Vue 3 Composables / SFC** 轻量适配层。
- **开箱即用的 AI 集成**：内置 [`llms.txt`](./llms.txt)、[`guidelines/anti-patterns.md`](./guidelines/anti-patterns.md)（8 大反面教材红线）、可安装 [`skills/ai-ui-kb/SKILL.md`](./skills/ai-ui-kb/SKILL.md) 与零依赖 CLI [`bin/ai-ui-kb.mjs`](./bin/ai-ui-kb.mjs)。

---

## 仓库目录结构（5 层架构）

```text
ai-ui-kb/
├── llms.txt                             # AI 总索引（Cursor / Claude / Gemini 直接读取）
├── registry.json                        # 5 层架构数据清单（驱动工作台、CLI 与未来扩展）
├── index.html                           # 零依赖 GitHub Pages 工作台（去盒化展墙 + 375px 手机框 + 去壳纯片段）
├── tokens/                              # 01 Foundations：W3C DTCG 2025.10 视觉变量（JSON 单源 -> CSS 编译）
│   ├── design-tokens.json               # 严格遵循 W3C DTCG 2025.10 正式规范的唯一真理源
│   └── tokens.css                       # 由 `npm run tokens` 自动生成的 --kb-* CSS 变量与工具原语
├── guidelines/                          # 01 Foundations：AI 写 H5 视觉红线
│   └── anti-patterns.md                 # 8 大 Do / Don't 正反对照规范
├── interactions/                        # 02 Interactions：移动端 H5 工程规范
│   └── mobile-h5-patterns.md            # 防滚动误触按压、rAF 3D 扫光、Safari 毛玻璃兜底
├── components/                          # 03 Components：194 套零依赖精选基准件（13 大深度类目）
│   ├── h5-cards/                        # 14 套流行风格与商业卡片
│   ├── motion-fx/                       # 20 套潮流微交互与空间动效
│   ├── h5-forms/                        # 23 套全谱系表单与日期输入（含 FM-23 16 运算符树状 Filter Editor）
│   ├── data-viz/                        # 26 套多维表格与可视化（含 DV-25 DevExpress 级拖拽分组汇总合并表、DV-26 紧凑会计科目树）
│   ├── h5-controls/                     # 14 套高质感按钮与精密物理控件（长按确认/双滑块直方图/旋转旋钮/SpeedDial/键帽/NPS/异步中止/磁吸 CTA）
│   ├── h5-ai/                           # 18 套 AI-Native 组件（思考流/Diff审阅/工具追踪/盲测/Artifact/Token预算/多Agent拓扑/RAG溯源/语音球/评测卡）
│   ├── h5-overlays/                     # 12 套手势弹层与反馈（阻尼抽屉/玻璃菜单/灵动岛/Sonner 栈/聚光灯指引/抽屉/快捷键/通知中心/批量浮条）
│   ├── h5-navigation/                   # 12 套导航与布局容器（悬浮 Dock/可折叠侧栏/面包屑/审批时间轴/拖拽分栏/分页/租户切换/文件树/状态条）
│   ├── h5-states/                       # 12 套系统态与管理原语（空态/403-404-500/骨架屏/Passkey SSO/审计流/RBAC矩阵/密钥/Webhook/配额/离线同步）
│   ├── h5-editors/                      # 12 套编辑器与代码画布（Markdown分栏/代码Diff/JSON树/SQL/公式/节点流/批注/CSV映射/正则/块级/Schema）
│   ├── h5-commerce/                     # 12 套计费交易与财资（席位报价/折算对比/收银台/物流追踪/多币种换汇/发票/支付库/阶梯费率/购物车/退款/License/券）
│   ├── h5-collab/                       # 12 套协同办公与看板（敏捷看板/周排班/讨论串/会议待办/OKR树/投票/审批箱/资产库/工单分诊/站会/负荷矩阵/路线图）
│   └── h5-mobile/                       # 10 套移动 H5 原生手势（滑动卡叠/底部操作表/字母索引/悬浮底栏/语音气泡/进度故事/安全PIN/筛选抽屉/吸底合算/长按菜单）
├── templates/                           # 04 Templates：15 套高辨识度旗舰业务整页
│   ├── fey-financial-cockpit.html       # TPL-1 Fey 精密暗夜金融终端驾驶舱
│   ├── industrial-telemetry-cockpit.html# TPL-2 德系工业精密仪器驾驶舱（Dieter Rams × Teenage Engineering）
│   ├── swiss-editorial-bi-sandbox.html  # TPL-3 瑞士金融年报 · What-If 经营沙盘
│   ├── spatial-bento-cockpit.html       # TPL-4 苹果空间非对称 Bento 驾驶舱
│   ├── linear-sprint-workspace.html     # TPL-5 Linear 极简研发迭代与工单指挥台
│   ├── stripe-revenue-billing-hub.html  # TPL-6 Stripe 风格订阅营收与账单财务中台
│   ├── vercel-deploy-observability.html # TPL-7 Vercel 风格发布流水线与边缘可观测台
│   ├── attio-crm-deal-pipeline.html     # TPL-8 Attio 风格高定大客商机与成交管道看板
│   ├── warroom-sla-incident-cockpit.html# TPL-9 故障应急与 SLA 战情指挥室
│   ├── mercury-treasury-accounts.html   # TPL-10 Mercury 风格多账户企业司库与大额拨付台
│   ├── notion-knowledge-wiki.html       # TPL-11 Notion × Craft 极简知识库文档工作台
│   ├── grafana-metrics-explorer.html    # TPL-12 Grafana × Datadog 极客级实时指标观测台
│   ├── posthog-product-analytics.html   # TPL-13 PostHog 风格产品增长漏斗与留存工作台
│   ├── raycast-ai-command-hub.html      # TPL-14 Raycast × Arc AI 桌面指令启动中枢
│   └── erp-power-grid-workbench.html    # TPL-15 现代高密度 ERP 单据与多维分组工作台（DevExpress 现代重构）
├── scripts/audit.mjs                    # 自动化语法、链接与无头 Chrome 多断点溢出/对齐质检脚本
├── .github/workflows/ci.yml             # GitHub Actions 自动质检 CI
├── adapters/                            # 05 Engineering：主流前端框架适配层
│   ├── headless/                        # 零依赖 ESM 交互原语 + TypeScript 声明
│   ├── tailwind/                        # Tailwind CSS v4 (@theme) & v3 Preset
│   └── vue3/                            # Vue 3 Composables / 指令 & ObsidianVipCard.vue
├── skills/ai-ui-kb/SKILL.md             # 05 Engineering：标准 Agent Skill（Cursor / Claude Code / Antigravity）
├── bin/ai-ui-kb.mjs                     # 05 Engineering：零依赖 Node 18+ CLI（list / add / prompt）
├── prompts/ai-system-prompt.md          # 系统提示词与 .cursor/rules 模板
├── CONTRIBUTING.md
└── LICENSE                              # MIT License
```

---

## 快速上手（4 种方式）

### 1. 给 Cursor / Claude / Gemini 直接投喂 `llms.txt`
```text
请先阅读 https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/llms.txt
并遵守 guidelines/anti-patterns.md 中的 Do/Don't 规范，参考 ai-01-thinking-stream 帮我做一个移动端 AI 问答气泡。
```

### 2. 安装为 Agent Skill
将 [`skills/ai-ui-kb/SKILL.md`](./skills/ai-ui-kb/SKILL.md) 放入你的全局或项目 skills 目录（适配 Antigravity / Claude Code / Cursor），AI 写前端时会自动检索 `registry.json` 并执行防同质化与触控规范。

### 3. 使用零依赖 CLI 拉取组件（Node 18+）
```bash
# 查看 5 维行业/受众/终端/密度/流派标签字典
node bin/ai-ui-kb.mjs taxonomy

# 按行业与受众过滤列出匹配组件
node bin/ai-ui-kb.mjs list --industry fintech --audience executive

# 一句话智能选型（支持叠加 --industry / --audience / --platform）
node bin/ai-ui-kb.mjs recommend "高管资金 BI 看板 + 审批工作流" --industry fintech --platform cockpit

# 复制纯卡片片段（自动剥离 html/body 壳）+ Design Tokens
node bin/ai-ui-kb.mjs add ai-01-thinking-stream --snippet --with-tokens --dir ./src/widgets

# 拉取曜石黑金卡 + Vue 3 Composables / SFC
node bin/ai-ui-kb.mjs add 06-obsidian-gold-vip --with-tokens --vue --dir ./src/components/vip
```

### 4. 在线体验工作台
👉 **https://zlz3907.github.io/ai-ui-kb/** （支持 375px 手机框预览、一键复制纯卡片代码片段与 AI 引用指令）

---

## English Overview

Full English documentation is available in **[README.en.md](./README.en.md)** and the live English workbench at **https://zlz3907.github.io/ai-ui-kb/?lang=en**.

**`ai-ui-kb` (v3.4)** is an open-source, bilingual (**English / 中文**) **AI-Native Visual & UI Knowledge Base and Project UI-Kit Architect** built for **Cursor, Claude Code, Codex, Antigravity**, and frontend teams.

### What's Inside
- **212 Zero-Dependency Single-File Curated Demos**: 197 interactive dual-theme components across **13 deep categories** (Data-Viz 26 incl. DevExpress-grade Power Grid & Subject Tree, Forms 23 incl. 16-op Filter Editor & Cross-Year Date Range, Motion-FX 20, AI-Native 18, Cards 14, Controls 14, Overlays 12, Navigation 12, System States 12, Editors 12, Commerce 12, Collab 12, Mobile H5 10) + **15 flagship full-page business blueprints**.
- **5-Dimension Selection Taxonomy**: Controlled `industries × audiences × platforms × density × aesthetics` metadata across `registry.json`, bilingual workbench UI, CLI (`--lang en|zh`), and Agent Skill.
- **Automated Headless Chrome Multi-Viewport Light/Dark CI Audit**: Every single demo is verified at `320px` Light and `373px` Dark (`0 defects`).
- **Mobile H5 Engineering Spec**: Scroll-safe tactile touch feedback, `rAF` 3D shimmer tilt, and Safari `-webkit-backdrop-filter` fallback standards (`interactions/mobile-h5-patterns.md`).
- **Core-First + Thin Framework Adapters**: Ready for **Vanilla H5**, **Tailwind CSS (v3 & v4)**, **Headless ESM/TS**, and **Vue 3 Composables + SFC** (`adapters/`).
- **Agent-Ready Distribution**: `llms.txt`, structured `registry.json`, installable Agent Skill (`skills/ai-ui-kb/SKILL.md`), zero-dependency Node CLI (`bin/ai-ui-kb.mjs`), and a live de-boxed GitHub Pages workbench (`index.html`).

- **代码与组件开源协议**：[MIT License](./LICENSE) © 2026 [zlz3907](https://github.com/zlz3907)。
- **品牌与商标保留权利**：**AUK / 傲刻** 名称、海雀图形标志与 `assets/` 视觉资产版权归原作者所有，不适用 MIT 开源授权，详见 [TRADEMARKS.md](./TRADEMARKS.md) 与 [品牌规范页](https://zlz3907.github.io/ai-ui-kb/#brand)。
