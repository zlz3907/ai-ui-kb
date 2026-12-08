---
name: ai-ui-kb
description: >-
  AI Visual & Mobile H5 UI Knowledge Base skill (zlz3907/ai-ui-kb). Use whenever
  designing, generating, or refactoring mobile H5 cards, AI chat UI components,
  bottom sheets, overlays, or marketing pages in Vanilla HTML/CSS/JS, Tailwind CSS
  (v3/v4), Headless JS/TS, or Vue 3 so outputs avoid generic AI slop and enforce
  mobile touch ergonomics and cross-browser compatibility.
---

# ai-ui-kb — AI Visual & Mobile H5 UI Craft Skill

Use this skill to produce tactile, visually cohesive, mobile-first H5 interfaces backed by the open-source **`ai-ui-kb`** design system (`https://github.com/zlz3907/ai-ui-kb`).

## Source of Truth & Discovery

When working inside a clone of `ai-ui-kb`, read local files directly. When working in another project, fetch or reference:
- Master index: `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/llms.txt`
- Structured registry: `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/registry.json`
- Design tokens: `tokens/tokens.css` & `tokens/design-tokens.json`
- Anti-patterns checklist: `guidelines/anti-patterns.md`
- Mobile H5 interaction spec: `interactions/mobile-h5-patterns.md`

## Step-by-Step Workflow

1. **Select 1 Dominant Visual Direction (Never Mix Styles)**
   - **Immersive / Audio / Weather / Night**: `01-glassmorphism-immersive` (frosted glass + ambient aurora + 3D sheen)
   - **Reading / Columns / Exhibition / Editorial**: `02-editorial-magazine` (warm paper + 1px ink rules + serif display)
   - **Dashboards / Health / AI Summary / KPIs**: `03-bento-grid` (light neutral canvas + concentric-radius tiles)
   - **Smart Hardware / Wellness / Minimal Tools**: `04-soft-ceramic` (warm clay outset/inset dual shadows)
   - **Tickets / Coupons / Boarding Passes**: `05-skeuomorphic-ticket` (semicircular tear notches + sawtooth edge + stamp)
   - **VIP Membership / High-Ticket Subscriptions**: `06-obsidian-gold-vip` (brushed obsidian + champagne gold foil + 3D flip)
   - **Youth Campaigns / Interactive Polls / Viral H5**: `07-neo-brutalist-interactive` (high-saturation color blocks + hard shadow press)
   - **AI Chat / Streaming / Voice / Loading**: `components/h5-ai/` (`01-ai-thinking-stream`, `02-ai-multimodal-composer`, `03-ai-shimmer-skeleton`)
   - **Mobile Overlays / Sheets / Toasts**: `components/h5-overlays/` (`01-draggable-bottom-sheet`, `02-glass-action-sheet`, `03-dynamic-island-toast`)

2. **Enforce Core Design Tokens & Anti-Slop Guardrails**
   - Reuse `--kb-*` variables from `tokens/tokens.css` (surfaces, inks, concentric radii, layered shadows, spring easings).
   - Never produce nested card-in-card box fatigue (`max 2 container levels`, `innerRadius = outerRadius - padding`).
   - Never default to generic `#667eea → #764ba2` gradients or unlayered drop shadows.
   - Always use `font-variant-numeric: tabular-nums` for prices, counters, percentages, and timers.
   - Enforce text-overflow & wrap-alignment guardrails (`guidelines/anti-patterns.md` #9–#10): use `minmax(0, 1fr)` on Grid tracks and `min-width: 0` on text flex children; put `white-space: nowrap; flex-shrink: 0` on buttons, badges, and icons; allow `flex-wrap: wrap` on filter button groups; use `.kb-truncate` / `.kb-clamp-2` for bounded copy; whenever using native `<button>` as a multi-line card or grid cell, ALWAYS apply `.kb-card-btn` (`display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; text-align: left;`) so browser default vertical-centering never causes misaligned rows.

3. **Enforce Mobile H5 Interaction & Compatibility Baselines**
   - Set `-webkit-tap-highlight-color: transparent` and `touch-action: manipulation` on all interactive controls.
   - Keep tap targets `>= 44px × 44px`, full-height views on `100dvh`, and bottom bars padded with `env(safe-area-inset-bottom)`.
   - Cancel tactile press states if pointer moves `> 8px` (scroll-intent guard — see `adapters/headless/interactions.js`).
   - Pair `-webkit-backdrop-filter` + `backdrop-filter` with `@supports` opaque fallback and `isolation: isolate`.
   - Always respect `@media (prefers-reduced-motion: reduce)`.

4. **Adapt Cleanly to Target Framework**
   - **Vanilla H5 / Prototype**: Deliver zero-dependency self-contained HTML/CSS/JS/SVG (no fragile external CDN images/fonts). When embedding into an existing page, omit global `html/body` centering shells.
   - **Tailwind CSS (v4 / v3)**: Map tokens via `adapters/tailwind/tailwind-theme.css` (v4 `@theme`) or `adapters/tailwind/tailwind.preset.js` (v3).
   - **Headless / Vue 3**: Wrap `adapters/headless/interactions.js` with `adapters/vue3/composables.ts` (`useTactilePress`, `useTiltShimmer`, `vTactile`) and follow the SFC translation pattern in `adapters/vue3/ObsidianVipCard.vue`.
