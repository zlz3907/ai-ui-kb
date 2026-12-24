<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-wordmark-zh-dark.svg" />
    <img src="./assets/logo-wordmark-zh-light.svg" alt="AUK 傲刻" width="272" height="60" />
  </picture>
</p>

# AUK 傲刻 · 给 AI 编程助手的可运行 UI 范例

[English guide](./README.en.md) · [Live demos in English](https://zlz3907.github.io/ai-ui-kb/?lang=en#overview) · [中文展墙](https://zlz3907.github.io/ai-ui-kb/?lang=zh#overview) · [Agent Skill](./skills/ai-ui-kb/SKILL.md) · [llms.txt](./llms.txt)

**Give your coding agent a working example and a test it can run.** Explore 272 demos, inspect the HTML, and adapt the interactions to your project.

选一个可以直接操作的界面，把源码和验收条件一起交给 AI。这里有 251 个组件范例和 21 套整页模板，覆盖企业后台、AI 应用和移动端。

### 试一试，找出库存为零的 4 条记录

[打开 ERP 工作台](https://zlz3907.github.io/ai-ui-kb/templates/erp-power-grid-workbench.html?lang=zh) → 切到「库存查询」→ 打开「行内过滤」→ 在「可用库存」列输入 `=0`。36 条样例中应命中 **4 条**，空值、10 和 20 都要排除。

[![ERP 工作台，支持销售台账与库存查询](./thumbs/light/tpl-15-erp-power-grid-workbench.webp)](https://zlz3907.github.io/ai-ui-kb/templates/erp-power-grid-workbench.html?lang=zh)

把这段话交给能访问 GitHub 的编程助手

> 阅读 https://github.com/zlz3907/ai-ui-kb/blob/main/adapters/headless/erp-grid-engine.js ，参考数值筛选逻辑，用当前项目已有的表格做库存查询。用 0、10、20、空值各一条做测试。输入 =0 时只返回第一条，清空筛选后恢复四条。运行测试并告诉我结果。

[查看 Vue 3 接入示例](./adapters/vue3/erp-grid/ErpDataGridExample.vue) · [查看回归测试](./scripts/test-erp-grid.mjs) · [试用 AI 代码差异审阅](https://zlz3907.github.io/ai-ui-kb/components/h5-ai/05-ai-diff-hunk-reviewer.html?lang=zh) · [体验移动筛选抽屉](https://zlz3907.github.io/ai-ui-kb/components/h5-mobile/08-mobile-filter-drawer.html?lang=zh) · [反馈接入体验](https://github.com/zlz3907/ai-ui-kb/issues/new)

---

## 核心亮点

- **272 个可运行范例**覆盖 13 类组件和 21 套整页模板。大部分支持明暗切换，部分驾驶舱采用固定暗色主题。可在[快速上手](https://zlz3907.github.io/ai-ui-kb/?lang=zh#quickstart)中按场景试用。
- **5 维行业/受众受控标签体系 & 一句话项目选型**：`registry.json` 内置 **行业领域（8 类）× 受众角色（5 类）× 终端形态（4 类）× 信息密度（3 类）× 视觉流派（8 类）** 标准标签字典及每套组件的 `bestFor / avoidWhen / pairsWith / reusableParts`，支持展墙多维秒筛、CLI `--industry / --audience / --platform` 精准过滤与全局 Agent Skill 一句话选型。
- **5 层可扩展信息架构**：由 [`registry.json`](./registry.json) 数据驱动，在线工作台支持「去盒化展墙 + 单焦点纯净画布 + 375px 手机真机框 + 一键剥离 `html/body` 纯片段复制」。
- **Core-First + Thin Adapters**：原生 HTML/CSS3/JS 为唯一视觉真理，同时附带 **Tailwind CSS（v3 / v4）**、**Headless ESM/TS 原语** 与 **Vue 3 Composables / SFC** 轻量适配层。
- **开箱即用的 AI 集成**：内置 [`llms.txt`](./llms.txt)、[`guidelines/anti-patterns.md`](./guidelines/anti-patterns.md)（反面教材红线）、可安装 [`skills/ai-ui-kb/SKILL.md`](./skills/ai-ui-kb/SKILL.md) 与零依赖 CLI [`bin/ai-ui-kb.mjs`](./bin/ai-ui-kb.mjs)。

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
│   └── anti-patterns.md                 # Do / Don't 正反对照规范
├── interactions/                        # 02 Interactions：移动端 H5 工程规范
│   └── mobile-h5-patterns.md            # 防滚动误触按压、rAF 3D 扫光、Safari 毛玻璃兜底
├── components/                          # 03 Components：251 套零依赖精选基准件（13 大深度类目）
│   ├── h5-cards/                        # 17 套流行风格与商业卡片
│   ├── motion-fx/                       # 21 套潮流微交互与空间动效
│   ├── h5-forms/                        # 25 套全谱系表单与日期输入（含 FM-23 16 运算符树状 Filter Editor、FM-25 快捷键录制）
│   ├── data-viz/                        # 30 套多维表格与可视化（含 DV-25 DevExpress 级分组汇总表、DV-26 科目树、DV-30 区域占比卡）
│   ├── h5-controls/                     # 17 套高质感按钮与精密物理控件（长按确认/双滑块/旋钮/外观密度/画布缩放工具栏）
│   ├── h5-ai/                           # 20 套 AI-Native 组件（思考流/Diff审阅/工具追踪/盲测/RAG切片管理/多会话工作台）
│   ├── h5-overlays/                     # 17 套手势弹层与反馈（阻尼抽屉/玻璃菜单/灵动岛/批量导出/协作者权限分享）
│   ├── h5-navigation/                   # 18 套导航与布局容器（悬浮 Dock/可折叠侧栏/三栏文档壳/初始化引导侧轨）
│   ├── h5-states/                       # 18 套系统态与管理原语（空态/Passkey/RBAC/灰度功能开关/数据留存隐私卡）
│   ├── h5-editors/                      # 17 套编辑器与代码画布（Markdown/Diff/SQL/Cron/Webhook 签名/GraphQL 调试）
│   ├── h5-commerce/                     # 17 套计费交易与财资（席位报价/收银台/换汇/发票/账单历史/算力点数充值）
│   ├── h5-collab/                       # 17 套协同办公与看板（看板/排班/OKR树/值班轮换/会议投票/上线签核清单）
│   └── h5-mobile/                       # 17 套移动 H5 原生手势（卡叠/PIN键盘/外勤打卡/报销票据/多人分账结算）
├── templates/                           # 04 Templates：21 套高辨识度旗舰业务整页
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
│   ├── erp-power-grid-workbench.html    # TPL-15 现代高密度 ERP 单据与多维分组工作台（DevExpress 现代重构）
│   ├── ai-agent-ops-eval-console.html   # TPL-16 AI Agent 编排评测与链路追踪中台
│   ├── customer-support-sla-inbox.html  # TPL-17 企业客服工单收件箱与 SLA 响应台
│   ├── enterprise-procurement-approval-hub.html # TPL-18 企业采购审批与预算控制中台
│   ├── enterprise-iam-compliance-center.html    # TPL-19 企业身份安全、SSO 与合规审计中台
│   ├── recruiting-pipeline-interview-desk.html  # TPL-20 企业招聘管道与面试评估工作台
│   └── api-developer-portal-console.html        # TPL-21 开发者 API 平台与调用遥测中台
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

在仓库根目录执行以下命令，导出完整的库存查询工作台并运行回归测试。浏览器测试需要 Chrome 或 Chromium。

```bash
node bin/ai-ui-kb.mjs add TPL-15 --dir ./auk-demo
npm run test:erp-grid
```

用浏览器打开 `auk-demo/erp-power-grid-workbench.html`，切到「库存查询」，打开「行内过滤」，在「可用库存」列输入 `=0`。应命中 4 条，清空后恢复 36 条。

要嵌入现有页面，可在导出命令末尾加上 `--snippet --with-tokens`，将片段放入页面并引入同目录的 `tokens.css`。只需复用数值筛选逻辑时，可直接参考 [matchColumnNumericFilter](./adapters/headless/erp-grid-engine.js)。

其他选型与导出命令

```bash
# 查看 5 维行业/受众/终端/密度/流派标签字典
node bin/ai-ui-kb.mjs taxonomy

# 按行业与受众过滤列出匹配组件
node bin/ai-ui-kb.mjs list --industry fintech --audience executive

# 一句话智能选型（支持叠加 --industry / --audience / --platform）
node bin/ai-ui-kb.mjs recommend "高管资金 BI 看板 + 审批工作流" --industry fintech --platform cockpit

# 复制纯卡片片段（自动剥离 html/body 壳）+ Design Tokens
node bin/ai-ui-kb.mjs add ai-01-thinking-stream --snippet --with-tokens --dir ./src/widgets

# 拉取曜石黑金卡和 Design Tokens
node bin/ai-ui-kb.mjs add 06-obsidian-gold-vip --with-tokens --dir ./src/components/vip
```

### 4. 在线体验工作台
👉 **https://zlz3907.github.io/ai-ui-kb/** （支持 375px 手机框预览、一键复制纯卡片代码片段与 AI 引用指令）

---

## English Overview

Full English documentation is available in **[README.en.md](./README.en.md)** and the live English workbench at **https://zlz3907.github.io/ai-ui-kb/?lang=en**.

- **代码与组件开源协议**：[MIT License](./LICENSE) © 2026 [zlz3907](https://github.com/zlz3907)。
- **品牌与商标保留权利**：**AUK / 傲刻** 名称、海雀图形标志与 `assets/` 视觉资产版权归原作者所有，不适用 MIT 开源授权，详见 [TRADEMARKS.md](./TRADEMARKS.md) 与 [品牌规范页](https://zlz3907.github.io/ai-ui-kb/#brand)。
