# ai-ui-kb · AI 视觉与 UI 知识库

<p align="center">
  <strong>专为 Cursor / Claude / Gemini 等 AI 编程工具打造的视觉与移动端 H5 UI 知识库</strong><br/>
  <em>An AI-Native Visual & Mobile H5 UI Knowledge Base — Core-First Vanilla HTML/CSS/JS + Tailwind CSS / Headless / Vue 3 Adapters</em>
</p>

<p align="center">
  <a href="https://zlz3907.github.io/ai-ui-kb/">🌐 在线视觉画廊 (Live Gallery)</a> ·
  <a href="./llms.txt">🤖 llms.txt (AI 总索引)</a> ·
  <a href="./components/h5-cards/README.md">🎴 7 套 H5 流行卡片</a> ·
  <a href="./adapters/README.md">🧩 框架适配层</a> ·
  <a href="#english-overview">🇺🇸 English</a>
</p>

---

## 为什么做 `ai-ui-kb`？

让 AI 直接写移动端 H5 界面时，经常遇到三个痛点：
1. **视觉同质化**（塑料感蓝紫渐变、阴影杂乱、圆角不同心）；
2. **移动端触控粗糙**（点击闪烁灰框、滑动误触发按压、Safari 毛玻璃失效掉帧）；
3. **框架耦合严重**（某框架组件换栈就失效，大模型难以复用）。

`ai-ui-kb` 采用 **Core-First + Thin Adapters（原生零依赖内核 + 轻量框架适配层）** 架构：
- **原生内核**：所有 Design Tokens、交互规范与 7 套流行 H5 卡片均以零依赖 HTML/CSS3/JS 实现，离线双击即跑、永不腐烂，也是 AI 理解与转译保真度最高的「唯一视觉真理」。
- **工程适配层**：同步提供 **Tailwind CSS（v3 / v4）**、**Headless 交互原语（JS/TS）** 与 **Vue 3 Composables + SFC 范例**，兼顾原生 H5 与现代前端工程接入。
- **AI 友好索引**：根目录内置符合 `llmstxt.org` 习惯的 [`llms.txt`](./llms.txt) 与 [`prompts/ai-system-prompt.md`](./prompts/ai-system-prompt.md)，一行链接即可挂载给 Cursor / Claude / Gemini。

---

## 仓库目录结构

```text
ai-ui-kb/
├── llms.txt                             # AI 总索引（Cursor / Claude / Gemini 直接读取）
├── registry.json                        # 5 层信息架构数据清单（驱动工作台目录与未来品类扩展）
├── index.html                           # 零依赖 GitHub Pages 工作台（左侧目录树 + 去盒化单焦点展台 + 375px 手机框 + 去壳纯片段复制）
├── tokens/
│   ├── design-tokens.json               # 01 Foundations：色彩、圆角、阴影、模糊度、动效物理 Token（JSON）
│   └── tokens.css                       # 即插即用的 --kb-* CSS 变量与暗黑模式覆盖
├── interactions/
│   └── mobile-h5-patterns.md            # 02 Interactions：H5 触控按压、3D 微光倾斜、毛玻璃兼容规范
├── components/
│   └── h5-cards/                        # 03 Components：7 套零依赖单文件 H5 流行卡片 + 选型矩阵（预留 controls/overlays/navigation 扩展位）
│       ├── README.md
│       ├── 01-glassmorphism-immersive.html  # 毛玻璃沉浸卡片
│       ├── 02-editorial-magazine.html       # 杂志编辑风卡片
│       ├── 03-bento-grid.html               # 轻便当盒 Bento 卡片
│       ├── 04-soft-ceramic.html             # 轻浮雕陶瓷卡片
│       ├── 05-skeuomorphic-ticket.html      # 拟物锯齿票券卡片
│       ├── 06-obsidian-gold-vip.html        # 曜石黑金会员卡片
│       └── 07-neo-brutalist-interactive.html # 新粗野撞色互动卡片
├── adapters/                            # 05 Engineering：主流前端框架轻量工程适配层
│   ├── README.md                        # 分层架构说明与 AI 跨框架转译指南
│   ├── headless/                        # 零依赖 ESM 交互原语 + TypeScript 声明
│   ├── tailwind/                        # Tailwind CSS v4 (@theme) & v3 Preset
│   └── vue3/                            # Vue 3 Composables / 指令 & Tailwind SFC 示例
├── prompts/
│   └── ai-system-prompt.md              # Cursor Rules / Claude / Gemini 系统提示词模板
├── CONTRIBUTING.md                      # 贡献指南
└── LICENSE                              # MIT License
```

---

## 快速上手（3 种使用方式）

### 1. 给 Cursor / Claude / Gemini 直接投喂

在对话中直接引用原始 `llms.txt` 链接：

```text
请先阅读 https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/llms.txt
参考 06-obsidian-gold-vip 风格与 mobile-h5-patterns.md 规范，帮我生成一个移动端黑卡会员权益 H5 卡片。
```

更多开箱即用的 `.cursor/rules` 与系统提示词模板，详见 [`prompts/ai-system-prompt.md`](./prompts/ai-system-prompt.md)。

### 2. 原生 H5 / CSS3 / JS 直接运行

无需 `npm install`，克隆后直接用浏览器打开 [`index.html`](./index.html) 或任意 `components/h5-cards/*.html` 即可交互体验；或在线访问 GitHub Pages 画廊：

👉 **https://zlz3907.github.io/ai-ui-kb/**

### 3. 接入 Tailwind CSS / Headless / Vue 3 项目

- 引入 [`tokens/tokens.css`](./tokens/tokens.css)
- 按项目技术栈引入 [`adapters/tailwind/`](./adapters/tailwind/)、[`adapters/headless/`](./adapters/headless/) 或 [`adapters/vue3/`](./adapters/vue3/)
- 详细配置见 [`adapters/README.md`](./adapters/README.md)

---

## English Overview

**`ai-ui-kb`** is an open-source **AI Visual & Mobile H5 UI Knowledge Base** crafted for AI coding assistants (**Cursor, Claude, Gemini**) and frontend engineers who care about visual craft and mobile touch fidelity.

### What's Included
1. **AI Master Index (`llms.txt`) & Prompt Templates (`prompts/ai-system-prompt.md`)**: Ready-to-use context links, Cursor rules, and anti-slop visual checklists.
2. **Design Tokens (`tokens/design-tokens.json` & `tokens/tokens.css`)**: Cohesive `--kb-*` CSS variables covering surfaces, typography, concentric border radii, layered shadows (glass, ceramic, obsidian gold, neo-brutalist), and spring motion curves.
3. **Mobile H5 Interaction Spec (`interactions/mobile-h5-patterns.md`)**: Battle-tested engineering patterns for scroll-safe tactile touch feedback, `rAF`-throttled 3D specular tilt, Safari `-webkit-backdrop-filter` fallbacks, and `prefers-reduced-motion`.
4. **7 Zero-Dependency Single-File H5 Cards (`components/h5-cards/`)**:
   - `01` **Glassmorphism Immersive** · `02` **Editorial Magazine** · `03` **Light Bento Grid** · `04` **Soft Ceramic** · `05` **Skeuomorphic Perforated Ticket** · `06` **Obsidian Black-Gold VIP** · `07` **Neo-Brutalist Interactive**
5. **Framework Adapters (`adapters/`)**: Core-First architecture with thin, idiomatic adapters for **Tailwind CSS (v3 & v4)**, **Headless ESM/TS interaction primitives**, and **Vue 3 Composables + SFC**.
6. **Zero-Dependency Visual Gallery (`index.html`)**: Live interactive showcase ready for GitHub Pages with one-click source copy and AI prompt export.

### Quick AI Usage
Point your AI assistant directly to:
```text
https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/llms.txt
```

### Contributing & License
Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before submitting a PR.
Released under the [MIT License](./LICENSE) © 2026 [zlz3907](https://github.com/zlz3907).
