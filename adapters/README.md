# Framework Adapters（框架工程适配层）

`ai-ui-kb` 采用 **Core-First + Thin Adapters（原生内核 + 轻量适配层）** 架构：

- **唯一视觉真理（Source of Truth）**：[`tokens/tokens.css`](../tokens/tokens.css) + [`components/h5-cards/*.html`](../components/h5-cards/README.md)（零依赖原生 H5 / CSS3 / JS）
- **轻量工程适配层（本目录）**：将 Token 体系与触控/3D 交互原语无缝映射到主流前端工程栈，零冗余复制、不绑死框架版本。

```text
tokens/design-tokens.resolver.json (+ themes/*.tokens.json)  ──▶  tokens/tokens.css (CSS Variables)
                                       │
       ┌───────────────────────────────┼───────────────────────────────┐
       ▼                               ▼                               ▼
Vanilla H5 / CSS3 / JS        Tailwind CSS (v3 & v4)        Headless Primitives (JS/TS)
(components/h5-cards/)        (adapters/tailwind/)          (adapters/headless/)
                                                                       │
                                                                       ▼
                                                            Vue 3 Composables & SFC
                                                            (adapters/vue3/)
```

---

## 1. Headless 交互原语（`adapters/headless/`）

零依赖纯 ESM + TypeScript 类型声明，无样式、不绑定任何 UI 框架，自带事件清理回收（`destroy()`）：

- `createTactilePress(el, opts)`：移动端防滚动误触按压反馈（移动超过 `8px` 自动取消按压态，同步设置 `.is-pressed` 与 `data-kb-pressed`）。
- `createTiltShimmer(el, opts)`：`requestAnimationFrame` 合帧的 3D 微光倾斜控制器（输出 `--rx`、`--ry`、`--mx`、`--my`、`--sheen`，自动尊重 `prefers-reduced-motion`）。
- `supportsBackdropFilter()`：检测毛玻璃兼容能力。

---

## 2. Tailwind CSS 适配（`adapters/tailwind/`）

### Tailwind CSS v4
在主样式文件中直接引入 `@theme` 映射：

```css
@import "tailwindcss";
@import "./tokens/tokens.css";
@import "./adapters/tailwind/tailwind-theme.css";
```

随后即可直接使用 `rounded-kb-lg`、`shadow-kb-ceramic`、`bg-kb-obsidian`、`text-kb-gold-light`、`ease-kb-spring`、`kb-pressable`、`kb-glass-card`。

### Tailwind CSS v3
在 `tailwind.config.js` 中挂载预设，并在入口 CSS 引入 `tokens/tokens.css`：

```js
import aiUiKbPreset from './adapters/tailwind/tailwind.preset.js';

export default {
  presets: [aiUiKbPreset],
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
};
```

---

## 3. Vue 3 适配（`adapters/vue3/`）

- [`composables.ts`](./vue3/composables.ts)：基于 Headless 原语封装的 `useTactilePress`、`useTiltShimmer` 及 `vTactile` 自定义指令（自动处理 `onMounted` / `watch` / `onBeforeUnmount`）。
- [`ObsidianVipCard.vue`](./vue3/ObsidianVipCard.vue)：标准的 **Vue 3 (`<script setup lang="ts">`) + Tailwind + Headless** 转换示范。

### 给 AI（Cursor / Claude / Gemini）的框架转译指令

> 「视觉与交互以 `components/h5-cards/03-bento-grid.html` 为准；请参照 `adapters/vue3/ObsidianVipCard.vue` 和 `adapters/tailwind/tailwind-theme.css` 的写法，将其无损转译为 Vue 3 + Tailwind 组件，保留所有触控防误触与动效降级逻辑。」
