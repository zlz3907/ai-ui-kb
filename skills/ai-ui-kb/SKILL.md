---
name: ai-ui-kb
description: >-
  Personal high-craft Visual & UI Knowledge Base skill (zlz3907/ai-ui-kb, v2.2 · 34 demos).
  Use whenever designing, generating, or refactoring BI dashboards, executive cockpits,
  ERP tables, Enterprise WeChat (企微) AI apps, mobile H5 cards, overlays, navigation bars,
  or micro-interactions in Vue 3 + Tailwind v4, React + Tailwind, or Vanilla HTML/CSS/JS
  so outputs match the user's exact aesthetic consensus and avoid generic AI slop.
---

# ai-ui-kb — High-Craft Visual & UI Consensus Skill (v2.2)

Use this skill to ensure every UI generated across the user's projects matches the exact aesthetic, W3C DTCG Design Tokens, and interaction standards of **`zlz3907/ai-ui-kb`** (`https://github.com/zlz3907/ai-ui-kb`).

## Source of Truth & Discovery

When working inside a local clone (`/Users/zhonglizhi/workspace/ai-ui-kb`), read local files directly. When working in any other project, reference or fetch:
- Master index: `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/llms.txt`
- Machine registry: `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/registry.json`
- W3C DTCG Tokens: `tokens/tokens.css` & `tokens/design-tokens.json`
- 10 Anti-Patterns (Mandatory Don't List): `guidelines/anti-patterns.md`
- Mobile H5 Interaction Spec: `interactions/mobile-h5-patterns.md`

## Complete Archetype Quick-Pick Map (34 Ready Demos)

Whenever the user cites a short code (e.g. `TPL-3`, `FX-2`, `DV-1`, `OV-3`) or describes a scenario, fetch the exact matching demo as the visual & interaction reference:

### Full-Page Business Blueprints (`templates/`)
- **`TPL-1` (`erp-project-workspace.html`)**: ERP dense Master-Detail table with compact/comfortable density toggle, floating multi-select batch bar, slide-over approval drawer.
- **`TPL-2` (`wecom-ai-ops-console.html`)**: Enterprise WeChat (企微) mobile/sidebar AI collaboration + hardware resource monitor + floating safe-area dock.
- **`TPL-3` (`fey-financial-cockpit.html`)**: **Fey App Dark Financial Terminal** — asymmetric 68/32 specular obsidian hero curve, benchmark Alpha overlay, draggable Range Scrubber, capital pool switcher, filterable settlement tape.
- **`TPL-4` (`industrial-telemetry-cockpit.html`)**: **Dieter Rams (Braun) × Teenage Engineering Industrial Cockpit** — matte warm aluminum chassis, recessed OLED oscilloscope, 4-channel 16-seg VU meters, rotary dial, 70-pip LED rack matrix with cool/isolate controls, Braun Safety Orange (`#FF4F00`) threshold fader.
- **`TPL-5` (`swiss-editorial-bi-sandbox.html`)**: **Swiss Financial Broadsheet · What-If BI Sandbox** — box-free architectural black rules, live SVG profit-bridge waterfall, 3 What-If simulation levers, clickable 2D CFO sensitivity matrix, live BU P&L table.
- **`TPL-6` (`spatial-bento-cockpit.html`)**: **Apple Spatial Asymmetric Bento Cockpit** — dark obsidian concentric 3-ring anchor tile, velocity spline, 84-day cadence heatmap, interactive milestones synced to rings, pod leaderboard.

### Signature Components (`components/`)
- **Trendy Cards (`h5-cards/01..07`)**: `01` Glassmorphism, `02` Editorial Magazine, `03` Light Bento, `04` Soft Ceramic, `05` Skeuomorphic Ticket, `06` Obsidian Gold VIP (with Vue 3 SFC), `07` Neo-Brutalist.
- **Trending Motion FX (`motion-fx/FX-1..FX-6`)**: `FX-1` Spotlight Proximity Bento, `FX-2` Command Palette `⌘K`, `FX-3` Kinetic Rolling Number Ticker, `FX-4` Liquid Glass 2.0 Pill, `FX-5` BlurText + Staggered Animated List, `FX-6` 3D Stacked Swipeable Card Deck.
- **AI-Native (`h5-ai/AI-1..AI-4`)**: `AI-1` Thinking & Citation Stream, `AI-2` Multimodal Voice/Prompt Bar, `AI-3` Shimmer Skeleton Reveal, `AI-4` Multi-Agent Human-in-the-Loop Board.
- **Data-Viz & Telemetry (`data-viz/DV-1..DV-3`)**: `DV-1` Animated Deployment Topology, `DV-2` Smart Telemetry Data Table, `DV-3` Hardware & GPU Resource Monitor.
- **Overlays (`h5-overlays/OV-1..OV-3`)**: `OV-1` Draggable Bottom Sheet, `OV-2` Glass ActionSheet, `OV-3` Dynamic Island Capsule Toast.
- **Navigation (`h5-navigation/NV-1..NV-3`)**: `NV-1` Floating Safe-Area Glass Dock, `NV-2` Scroll-Aware Frosted Header, `NV-3` Spring Capsule TabBar.
- **Controls (`h5-controls/CT-1..CT-2`)**: `CT-1` Tactile Motion Buttons & Segmented, `CT-2` Floating-Label Motion Form.

## Non-Negotiable Quality Guardrails

1. **Zero AI Slop**: Pick ONE dominant aesthetic per screen. Never default to purple-blue neon gradients, card-in-card shadow boxes, or sci-fi glowing radar rings.
2. **W3C DTCG Tokens First**: Use `--kb-*` variables from `tokens/tokens.css` (neutral 50–950, `--kb-chart-1..6`, typography scale, 4px spacing, concentric radii, z-index layers, spring easings).
3. **Tabular Precision**: Enforce `font-variant-numeric: tabular-nums` on every KPI, financial amount, percentage, counter, and table column.
4. **Zero Overflow & Alignment Bugs (`anti-patterns.md` #9–#10)**:
   - Always use `minmax(0, 1fr)` on CSS Grid tracks and `min-width: 0` on flex/grid text wrappers.
   - Put `white-space: nowrap; flex-shrink: 0` on buttons, badges, and status pills; allow `flex-wrap: wrap` on segmented/filter groups.
   - Whenever using `<button>` as a multi-line card or grid cell, ALWAYS apply `.kb-card-btn` (`display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; text-align: left; font: inherit;`).
5. **Mobile Ergonomics & Compatibility**: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `>= 44px` hit targets, `100dvh`, `env(safe-area-inset-bottom)`, pointer scroll-cancel (`> 8px`), `-webkit-backdrop-filter` + `@supports` fallback, and `@media (prefers-reduced-motion: reduce)`.

## Translating Cleanly Into User Projects

- **Vue 3 + Tailwind CSS v4 (User's Primary Stack)**:
  - Map `--kb-*` via `adapters/tailwind/tailwind-theme.css` (`@theme`) and import `tokens/tokens.css`.
  - Reuse `adapters/vue3/composables.ts` (`useTactilePress`, `useTiltShimmer`, `vTactile`) for physics & scroll-safe touch feedback.
  - Convert self-contained HTML demos into clean `<script setup lang="ts">` SFCs using reactive `ref`/`computed` state and props, stripping demo-only `html/body` page shells and `.hint` captions.
- **React + Tailwind CSS**:
  - Extract reusable presentational sub-components (e.g., `KpiStrip`, `WaterfallChart`, `RangeScrubber`) with TypeScript props and `tokens.css` variables.
- **Vanilla HTML / Quick Prototype**:
  - Embed stripped snippets (`--snippet`) or run `npx github:zlz3907/ai-ui-kb init` / `add <id>`.
