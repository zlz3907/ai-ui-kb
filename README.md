# ai-ui-kb · AI 视觉与 UI 知识库

<p align="center">
  <strong>专治「AI 写界面塑料感 & 触控粗糙」的开源视觉与动效知识库（v3.0 · 132 套零凑数精选 · 全量明暗双态 CI 质检）</strong><br/>
  <em>AI-Native Visual &amp; UI Knowledge Base &amp; Project UI-Kit Selector — W3C DTCG Design Tokens + Curated Ecosystem Standards + 132 Handcrafted Zero-Dependency Dual-Theme Demos (9 Component Categories · 10 Flagship Business Blueprints)</em>
</p>

<p align="center">
  <a href="https://zlz3907.github.io/ai-ui-kb/">🌐 在线沉浸工作台 (Live Workbench)</a> ·
  <a href="./llms.txt">🤖 llms.txt (AI 总索引)</a> ·
  <a href="./skills/ai-ui-kb/SKILL.md">⚡ Agent Skill</a> ·
  <a href="./guidelines/anti-patterns.md">🚫 Do / Don't 反面教材</a> ·
  <a href="#english-overview">🇺🇸 English</a>
</p>

---

## 核心亮点

- **132 套零依赖单文件精选范本（全量明暗双态 + 无头 Chrome 多断点质检）**：拒绝廉价换色凑数，每一套均为独立高频 UI/交互原型——覆盖 **W3C DTCG Design Tokens** + **生态标准推荐** + **表单与日期输入 16（FM-1~16）** + **表格与数据可视化 16（DV-1~16）** + **流行风格卡片 14（01~14）** + **潮流微交互与动效 14（FX-1~14）** + **动效按钮与微控件 14（CT-1~14）** + **AI 专属组件 12（AI-1~12）** + **手势弹层与反馈 12（OV-1~12）** + **导航与布局容器 12（NV-1~12）** + **系统态与管理原语 12（ST-1~12）** + **10 套旗舰整页模板（Fey / 德系工业 / 瑞士年报 / Apple Bento / Linear / Stripe / Vercel / Attio / War Room / Mercury）**。
- **一句话生成项目专属组件库**：`registry.json` 内置每套组件的 `aesthetic / bestFor / avoidWhen / pairsWith / reusableParts` 结构化选型描述，配合全局 Agent Skill 与 `cli recommend` 命令，一句话即可为任意新/老项目自动挑出配套组件清单并一键初始化底座。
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
├── tokens/                              # 01 Foundations：色彩、圆角、阴影、动效物理变量
│   ├── design-tokens.json
│   └── tokens.css
├── guidelines/                          # 01 Foundations：AI 写 H5 视觉红线
│   └── anti-patterns.md                 # 8 大 Do / Don't 正反对照规范
├── interactions/                        # 02 Interactions：移动端 H5 工程规范
│   └── mobile-h5-patterns.md            # 防滚动误触按压、rAF 3D 扫光、Safari 毛玻璃兜底
├── components/                          # 03 Components：122 套零依赖精选基准件（9 大深度类目）
│   ├── h5-cards/                        # 14 套流行风格与商业卡片
│   ├── motion-fx/                       # 14 套潮流微交互与空间动效
│   ├── h5-forms/                        # 16 套全谱系表单与日期输入（Input/Textarea/OTP/Radio/Checkbox/Select/Upload/DateRange/Cron/Signature/Cascader...）
│   ├── data-viz/                        # 16 套多维表格与可视化（拓扑/行内编辑表/树形表/财务账单/漏斗/同期群/雷达/桑基/甘特/日志/子弹/矩形树图）
│   ├── h5-controls/                     # 14 套高质感按钮与精密物理控件（长按确认/双滑块直方图/旋转旋钮/SpeedDial/键帽/NPS/异步中止/磁吸 CTA）
│   ├── h5-ai/                           # 12 套 AI-Native 组件（思考流/Diff审阅/工具追踪/模型参数/划词润色/盲测竞技场/Artifact/护栏）
│   ├── h5-overlays/                     # 12 套手势弹层与反馈（阻尼抽屉/玻璃菜单/灵动岛/Sonner 栈/聚光灯指引/抽屉/快捷键/通知中心/批量浮条）
│   ├── h5-navigation/                   # 12 套导航与布局容器（悬浮 Dock/可折叠侧栏/面包屑/审批时间轴/拖拽分栏/分页/租户切换/文件树/状态条）
│   └── h5-states/                       # 12 套系统态与管理原语（空态/403-404-500/骨架屏/Passkey SSO/审计流/RBAC矩阵/密钥/Webhook/配额/离线同步）
├── templates/                           # 04 Templates：10 套高辨识度旗舰业务整页
│   ├── fey-financial-cockpit.html       # TPL-1 Fey 精密暗夜金融终端驾驶舱
│   ├── industrial-telemetry-cockpit.html# TPL-2 德系工业精密仪器驾驶舱（Dieter Rams × Teenage Engineering）
│   ├── swiss-editorial-bi-sandbox.html  # TPL-3 瑞士金融年报 · What-If 经营沙盘
│   ├── spatial-bento-cockpit.html       # TPL-4 苹果空间非对称 Bento 驾驶舱
│   ├── linear-sprint-workspace.html     # TPL-5 Linear 极简研发迭代与工单指挥台
│   ├── stripe-revenue-billing-hub.html  # TPL-6 Stripe 风格订阅营收与账单财务中台
│   ├── vercel-deploy-observability.html # TPL-7 Vercel 风格发布流水线与边缘可观测台
│   ├── attio-crm-deal-pipeline.html     # TPL-8 Attio 风格高定大客商机与成交管道看板
│   ├── warroom-sla-incident-cockpit.html# TPL-9 故障应急与 SLA 战情指挥室
│   └── mercury-treasury-accounts.html   # TPL-10 Mercury 风格多账户企业司库与大额拨付台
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
# 查看全部 13 套组件 ID
node bin/ai-ui-kb.mjs list

# 复制纯卡片片段（自动剥离 html/body 壳）+ Design Tokens
node bin/ai-ui-kb.mjs add ai-01-thinking-stream --snippet --with-tokens --dir ./src/widgets

# 拉取曜石黑金卡 + Vue 3 Composables / SFC
node bin/ai-ui-kb.mjs add 06-obsidian-gold-vip --with-tokens --vue --dir ./src/components/vip
```

### 4. 在线体验工作台
👉 **https://zlz3907.github.io/ai-ui-kb/** （支持 375px 手机框预览、一键复制纯卡片代码片段与 AI 引用指令）

---

## English Overview

**`ai-ui-kb` (v1.2)** is an open-source **AI-Native Visual & Mobile H5 UI Knowledge Base** built for **Cursor, Claude, Gemini**, and frontend engineers who want tactile, high-craft mobile UI instead of generic AI slop.

### What's Inside
- **13 Zero-Dependency Single-File H5 Components**: 7 visual-style cards (`components/h5-cards/`), 3 AI-native chat/voice/skeleton components (`components/h5-ai/`), and 3 gesture/overlay primitives (`components/h5-overlays/`).
- **Foundations & Anti-Patterns**: Unified `--kb-*` CSS/JSON Design Tokens (`tokens/`) plus 8 concrete **Do / Don't** anti-slop guardrails (`guidelines/anti-patterns.md`).
- **Mobile H5 Engineering Spec**: Scroll-safe tactile touch feedback, `rAF` 3D shimmer tilt, and Safari `-webkit-backdrop-filter` fallback standards (`interactions/mobile-h5-patterns.md`).
- **Core-First + Thin Framework Adapters**: Ready for **Vanilla H5**, **Tailwind CSS (v3 & v4)**, **Headless ESM/TS**, and **Vue 3 Composables + SFC** (`adapters/`).
- **Agent-Ready Distribution**: `llms.txt`, structured `registry.json`, installable Agent Skill (`skills/ai-ui-kb/SKILL.md`), zero-dependency Node CLI (`bin/ai-ui-kb.mjs`), and a live de-boxed GitHub Pages workbench (`index.html`).

Released under the [MIT License](./LICENSE) © 2026 [zlz3907](https://github.com/zlz3907).
