# W3C DTCG 2025.10 & WCAG 2.1 AA 参考标准（项目规范与学习手册）

> 定位：本文档既是 **AUK 傲刻（`ai-ui-kb`）的视觉底层参考标准**，也是一份面向工程团队与学习者的 **W3C DTCG + WCAG 速查手册**。
> 核心闭环：**DTCG 管“设计变量的结构化源头与多端同步”，WCAG 管“明暗模式下的可读性与无障碍底线”**。

---

## 1. W3C DTCG 2025.10：设计令牌国际标准

**DTCG（Design Tokens Community Group）** 是 W3C 旗下的设计令牌标准工作组。**`2025.10`** 是其首个稳定正式版规范（Stable Release），用来解决设计师（Figma）与工程侧（CSS / Tailwind / 原生端）长期各自手写色值、主题切换易漏改、难以校验的痛点。

### 1.1 DTCG 2025.10 三大核心模块

| 模块 | 官方规范路径 | 核心职责 | 本项目落地文件 |
| --- | --- | --- | --- |
| **Format Module** | `/tr/2025.10/format/` | 定义标准 JSON 结构：`$type`（类型）、`$value`（值）、`$description`（语义说明）及 `{group.token}` 别名引用语法 | `tokens/design-tokens.json` |
| **Color Module** | `/tr/2025.10/color/` | 定义与平台无关的色彩对象：基于 CSS Color 4 的 `colorSpace`（如 `srgb`）、`components` 数组与可选 `hex` 回退 | `tokens/design-tokens.json` · `tokens/themes/*.tokens.json` |
| **Resolver Module** | `/tr/2025.10/resolver/` | 定义上下文解析规则：通过 `sets`（基础集）、`modifiers`（如 `theme: light / dark`）与 `resolutionOrder` 解析最终变量表 | `tokens/design-tokens.resolver.json` |

### 1.2 本项目分层架构（Single Source of Truth）

1. **Tier 1 · 原子标尺层（`primitive.*`）**：纯客观的 Slate 灰阶 `0–950`、品牌/状态色阶、4px 间距序列、100 步进字重、圆角与缓动曲线，不包含具体业务场景。
2. **Tier 2 · 主题语义层（`theme.*` + Resolver）**：定义界面画布（`bg`、`card`、`surfaceHover`）、墨色（`text`、`textSecondary`、`textMuted`）、边框（`border`、`borderInteractive`）、状态四件套（`success / warning / danger / info`）、焦点环（`focusRing`）与通用图表色板（`chart.series1..6`），通过 `light` / `dark` 两个 Context 解析为同一组 `--kb-*` CSS 变量。
3. **Tier 3 · 流派皮肤与兼容别名（`skin.*` / `compat.*`）**：仅保留与基础主题解耦的强特征流派材质（毛玻璃、陶瓷浮雕、新粗野、曜石金等）及历史兼容别名；所有业务组件直接在自身 CSS 中使用 `var(--kb-*, 原值)` 消费 Tier 2 语义。
4. **单源编译约定**：严禁直接手工修改 `tokens/tokens.css`；修改任意 JSON 源文件后统一执行 `npm run tokens` 生成，并由官方 Schema 校验格式合法性。

---

## 2. W3C WCAG 2.1 / 2.2 AA：视觉无障碍硬性底线

**WCAG（Web Content Accessibility Guidelines）** 是 W3C 制定的网页内容无障碍国际标准，分 A / AA / AAA 三级，主流 Web 应用与企业级工作台均以 **Level AA** 作为工程准入门槛。

### 2.1 本项目强制门禁的 3 条核心成功标准

| 准则编号 | 名称与等级 | 硬性数值 / 规则要求 | 覆盖对象与典型反例 | 本项目自动检查机制 |
| --- | --- | --- | --- | --- |
| **1.4.3** | **Contrast (Minimum)**（Level AA） | 普通文本对比度 **≥ 4.5:1**；大号文本（≥ 24px 或 ≥ 18.66px 粗体）**≥ 3:1** | 正文墨色、弱辅助文案、按钮文字、状态胶囊徽章（`success / warning / danger / info`）；避免浅灰底配浅灰字 | `npm run tokens:check`（64 项文本对比度计算）+ `npm run audit` 真实渲染校验 |
| **1.4.11** | **Non-text Contrast**（Level AA · 2.1 新增） | UI 交互组件边界与关键图形对象对比度 **≥ 3:1** | 输入框/选择器边框（`--kb-border-interactive`）、键盘焦点环（`--kb-focus-ring`）、图表数据系列色（`--kb-chart-1..6`）；避免极浅描边隐形 | `npm run tokens:check`（48 项非文本对比度门禁，Light/Dark 全覆盖） |
| **2.4.7** | **Focus Visible**（Level AA） | 键盘可达界面必须有清晰可见的焦点指示器 | 所有按钮、链接、输入框、选项卡与自定义控件保留 `:focus-visible` 高亮双环；**严禁**写 `outline: none;` 或 `outline: 0;` | `npm run audit` 静态扫描源码 + 无头 Chrome 验证 |

### 2.2 DTCG 与 WCAG 如何协同闭环

- **先规范源头（DTCG）**：明暗两套语义色均在 JSON 中显式声明并解析，组件不硬编码 `#hex`，避免暗黑模式遗漏适配。
- **再守住底线（WCAG）**：每次执行 `npm run tokens` / `npm run tokens:check`，脚本会基于解析后的前景色与背景色实时按相对亮度公式计算对比度（当前共 **112 项**：`1.4.3` 文本 64 项 + `1.4.11` 非文本 48 项）。任意一项不达标即直接阻断构建，确保规范与无障碍门禁永不脱节。

---

## 3. 官方权威参考 URL（Authoritative References）

### 3.1 W3C DTCG 官方规范与 Schema

| 资源名称 | 说明 | 官方权威链接 |
| --- | --- | --- |
| **DTCG 2025.10 规范总览** | Design Tokens 首个稳定版总入口 | https://www.designtokens.org/tr/2025.10/ |
| **Format Module 2025.10** | Token 文件格式、`$type` / `$value` 与别名规范 | https://www.designtokens.org/tr/2025.10/format/ |
| **Color Module 2025.10** | 结构化色彩空间（`colorSpace` / `components`）规范 | https://www.designtokens.org/tr/2025.10/color/ |
| **Resolver Module 2025.10** | 主题与多上下文解析器（`sets` / `modifiers`）规范 | https://www.designtokens.org/tr/2025.10/resolver/ |
| **Format JSON Schema** | 本项目用于校验 `design-tokens.json` 的官方 Schema | https://www.designtokens.org/schemas/2025.10/format.json |
| **Resolver JSON Schema** | 本项目用于校验 `design-tokens.resolver.json` 的官方 Schema | https://www.designtokens.org/schemas/2025.10/resolver.json |
| **W3C DTCG 社区工作组** | W3C Design Tokens Community Group 官方主页 | https://www.w3.org/community/design-tokens/ |
| **DTCG 官方 GitHub 仓库** | 规范源码、Issue 讨论与生态参考实现 | https://github.com/design-tokens/community-group |

### 3.2 W3C WCAG 官方标准与理解指南

| 资源名称 | 说明 | 官方权威链接 |
| --- | --- | --- |
| **WCAG Standards Overview** | W3C WAI 官方 WCAG 标准体系总览与版本说明 | https://www.w3.org/WAI/standards-guidelines/wcag/ |
| **WCAG 2.1 正式规范** | Web 内容无障碍指南 2.1 W3C 推荐标准（引入 1.4.11） | https://www.w3.org/TR/WCAG21/ |
| **WCAG 2.2 正式规范** | Web 内容无障碍指南 2.2 W3C 现行推荐标准 | https://www.w3.org/TR/WCAG22/ |
| **How to Meet WCAG (Quick Reference)** | 按版本（2.0/2.1/2.2）与等级（A/AA/AAA）筛选的官方速查表 | https://www.w3.org/WAI/WCAG22/quickref/ |
| **Understanding 1.4.3: Contrast (Minimum)** | 最小文本对比度（4.5:1 / 3:1）官方意图与案例详解 | https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html |
| **Understanding 1.4.11: Non-text Contrast** | 非文本交互边框、图标与图表对比度（3:1）官方详解 | https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html |
| **Understanding 2.4.7: Focus Visible** | 键盘焦点可见性原则与常见失效反例官方详解 | https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html |
