# ai-ui-kb · AI 视觉与 UI 知识库

<p align="center">
  <strong>专治「AI 写界面塑料感 & 触控粗糙」的开源视觉与动效知识库（v2.4 · 40 套全量 CI 质检 · 支持 AI 一句话项目选型）</strong><br/>
  <em>AI-Native Visual &amp; UI Knowledge Base &amp; Project UI-Kit Selector — W3C DTCG Design Tokens + Curated Icon/Table/Form/Chart Standards + 40 Zero-Dependency Demos (Forms &amp; Date · Tables &amp; Viz · Buttons · Cards · Motion FX · AI · Overlays · Nav · 4 Flagship BI Cockpits)</em>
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

- **40 套零依赖单文件精品范本（全量自动化像素质检）**：覆盖 **W3C DTCG Design Tokens** + **生态标准推荐** + **独立表单与日期体系 5（FM-1~5）** + **表格与可视化系列 5（DV-1~5）** + **流行卡片 7** + **潮流微交互 6** + **AI 协同 4** + **手势弹层与菜单 4** + **导航容器 3** + **高质感按钮与微控件 2** + **4 套旗舰 BI/驾驶舱整页（Fey 金融终端、德系工业仪器、瑞士年报 What-If 沙盘、Apple Spatial Bento）**。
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
├── components/                          # 03 Components：36 套零依赖单文件基准件
│   ├── h5-cards/                        # 7 套 H5 流行风格卡片 + 场景选型指南
│   ├── motion-fx/                       # 6 套潮流微交互（聚光灯 Bento、⌘K 命令面板、滚轮数字、液态玻璃 2.0、BlurText 流、3D 堆叠切卡）
│   ├── h5-forms/                        # 5 套完整表单与日期体系（呼吸验证表单、多选 Combobox、金额/Textarea/OTP、Radio/Checkbox/Select/上传、日期范围选择器）
│   ├── data-viz/                        # 5 套表格与可视化（部署拓扑、智能数据表、GPU 监控、行内编辑透视表、ERP 批处理审批表）
│   ├── h5-controls/                     # 2 套高质感按钮与物理控件（流光/变形/分段按钮、长按防误触/步进器/Split/LED 开关）
│   ├── h5-ai/                           # 4 套 AI 组件（流式思考、多模态输入/声波、流光骨架屏、AI 员工协同看板）
│   ├── h5-overlays/                     # 4 套手势与弹层（阻尼抽屉、毛玻璃 ActionSheet、灵动岛 Toast、玻璃右键菜单/Popover/弹窗）
│   └── h5-navigation/                   # 3 套导航与容器（安全区悬浮 Dock、滚动折叠磨砂顶栏、弹簧胶囊 TabBar）
├── templates/                           # 04 Templates：4 套旗舰 BI 与高管驾驶舱整页
│   ├── fey-financial-cockpit.html       # TPL-1 Fey 精密暗夜金融终端驾驶舱
│   ├── industrial-telemetry-cockpit.html# TPL-2 德系工业精密仪器驾驶舱（Dieter Rams × Teenage Engineering）
│   ├── swiss-editorial-bi-sandbox.html  # TPL-3 瑞士金融年报 · What-If 经营沙盘
│   └── spatial-bento-cockpit.html       # TPL-4 苹果空间非对称 Bento 驾驶舱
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
