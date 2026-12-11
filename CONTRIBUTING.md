# Contributing to `ai-ui-kb`

感谢你关注并愿意共同完善 **ai-ui-kb（AI 视觉与 UI 知识库）**！为了让人类开发者和 AI 工具（Cursor / Claude / Gemini）都能获得稳定、高审美、可落地的参考规范，请遵循以下贡献约定。

---

## 核心设计原则

1. **原生内核零依赖（Zero-Dependency Core）**
   - `components/h5-cards/` 中的所有演示文件必须是**单文件自包含 HTML**（内联 CSS、原生 JS、内联 SVG）。
   - 不引入外部 CDN 脚本、在线图床或易失效字体外链，确保断网双击即可完整呈现。
2. **严格对齐 Design Tokens**
   - 新增风格或组件时，优先复用 [`tokens/tokens.css`](./tokens/tokens.css) 中的 `--kb-*` 变量；确有新视觉体系需补充时，修改 `tokens/design-tokens.json` / `tokens/themes/*.tokens.json`（严格遵循 W3C DTCG `2025.10` Format + Resolver 规范）并运行 `npm run tokens` 自动生成 `tokens/tokens.css`。
3. **移动端 H5 工程底线**
   - 交互元素设置 `-webkit-tap-highlight-color: transparent` 与 `touch-action: manipulation`。
   - 触控热区不小于 `44px × 44px`；数值采用 `font-variant-numeric: tabular-nums`。
   - 毛玻璃效果必须同时声明 `-webkit-backdrop-filter`、`backdrop-filter` 与 `@supports` 兜底底色。
   - 所有持续动画、3D 倾斜与弹性缩放必须尊重 `@media (prefers-reduced-motion: reduce)`。
4. **支持画廊嵌入模式（`?embed=1`）**
   - 新增卡片请在 `<head>` 中检测 `?embed=1` 并为 `<html>` 添加 `.is-embed` 类，收紧外边距并隐藏底部操作提示文案，以便在根目录 [`index.html`](./index.html) 中美观展示。
5. **框架适配层保持「薄且规范」**
   - 欢迎在 [`adapters/`](./adapters/README.md) 中补充 React / Svelte / UnoCSS 等轻量适配层，但请基于 `adapters/headless/interactions.js` 封装，不要复制维护多套重复的视觉样式。

---

## 提交 Pull Request 清单

- [ ] 新组件顶部包含标准的 `ai-ui-kb Component Metadata` 注释块（id / name / scenarios / interactions / dependencies）。
- [ ] 已在桌面浏览器与移动端视口（375px 宽度）检查排版与触控反馈，无水平溢出。
- [ ] 如新增了卡片、Token 或适配层，已同步更新：
  - [`llms.txt`](./llms.txt)
  - [`components/h5-cards/README.md`](./components/h5-cards/README.md)（如适用）
  - [`index.html`](./index.html) 画廊列表（如适用）
- [ ] 提交信息清晰简洁（推荐使用 Conventional Commits，如 `feat(cards): add holographic receipt card`、`docs(tokens): document spring easing`）。

欢迎通过 Issue 提出新风格灵感、移动端 WebView 踩坑案例或 AI 提示词优化建议！
