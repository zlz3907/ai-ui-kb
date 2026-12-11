# ai-ui-kb Workspace Rules

These rules apply unconditionally to every AI session, subagent, and contributor working inside this repository.

## 1. Core Architecture & Zero Dependencies
- Keep `package.json` free of third-party runtime or dev dependencies (Node `>= 18` ESM built-ins only).
- All component/template demos under `components/` and `templates/` must remain self-contained single-file HTML (no external CDNs or brittle image URLs), adapting to both Light and Dark themes unless marked `dark-only`.

## 2. Design Tokens Single Source of Truth (W3C DTCG 2025.10)
- Token sources live exclusively in:
  - `tokens/design-tokens.json` (foundation primitives, typography, mode-agnostic component contracts, isolated `skin.*`, deprecated `compat.*` aliases)
  - `tokens/themes/light.tokens.json` & `tokens/themes/dark.tokens.json`
  - `tokens/design-tokens.resolver.json` (W3C DTCG `2025.10` Resolver)
- **Never** edit `tokens/tokens.css` directly. Edit JSON sources and run `npm run tokens`.
- **Never** duplicate or hardcode token values (raw hex/rgba colors, durations, shadows, px sizes) in `index.html`, `i18n/*.json`, or `scripts/build-tokens.mjs`. `#tokens` and adapters must read live `--kb-*` CSS variables or resolved JSON values.
- Accessibility contrast gates enforced by `scripts/build-tokens.mjs`:
  - **WCAG 1.4.3**: text contrast `>= 4.5:1` across Light and Dark.
  - **WCAG 1.4.11**: non-text interactive borders (`borderInteractive`), `focusRing`, and BI `chart.series1..6` `>= 3:1` across Light and Dark.
  - **WCAG 2.4.7**: keep visible `:focus-visible` indicators everywhere; **never** add `outline: none;` or `outline: 0;`.

## 3. Defensive CSS Layout Rules (Zero Overflow & Alignment Bugs)
1. **Grid & Flex Shrinkage**: Always use `minmax(0, 1fr)` on CSS Grid tracks; put `min-width: 0` on Grid/Flex children containing text, code, or nested cards.
2. **Narrow Direct-Child Selectors**: Never use broad rules like `.row > div { flex: 1 }` if `.row` also contains an action button group (`.wall-actions`). Target `.row > div:first-child` so button groups stay intrinsic-sized (`flex: 0 0 auto`) and can `flex-wrap: wrap` cleanly on narrow (`375px`) viewports.
3. **Name + Count Card Headers**: Left label uses `min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`; right counter/badge uses `flex-shrink: 0; white-space: nowrap;`.
4. **Dynamic-Count Horizontal Strips**: Parameterize equal-width columns via CSS variables (e.g., `grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr))`) instead of fixed column counts so adding/removing token steps never wraps or misaligns.
5. **Long Strings & Cross-OS i18n Margin**: Add `overflow-wrap: anywhere` to prose containing paths/URLs and `overflow-x: auto` to `<pre>`. Design `375px` mobile layouts with >= 20% headroom for `pt-BR` / `es` / `id` text expansion and Linux headless font metrics (`scrollWidth <= 375`).
6. **Buttons & Selects**: Keep single-line buttons/pills `white-space: nowrap; flex-shrink: 0;` and height `<= 44px`; use `.kb-card-btn` for multi-line `<button>` cards and `.kb-select` (never unstyled native `<select>`).

## 4. Multi-Locale Parity (`i18n/`)
- Every edit to `i18n/zh.json` or `i18n/en.json` must stay synchronized in key structure and array shapes across **all** locales declared in `i18n/locales.json` (`zh`, `en`, `pt-BR`, `id`, `es`).
- Non-CJK locale files (`usesCjk: false`, except intentional `langSwitchLabel`) and rendered UI must contain zero CJK characters.

## 5. Mandatory Verification & Regression Discipline
- After any token change: run `npm run tokens && npm run tokens:check`.
- After any UI, token showcase, adapter, i18n, or demo change: run `npm run audit` and confirm **0 defects** across all viewports, themes, and locales before committing or pushing.
- Whenever a new class of layout overflow or visual defect is discovered, add a permanent programmatic check for that pattern in `scripts/audit.mjs`.
