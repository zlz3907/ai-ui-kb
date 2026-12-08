---
name: ai-ui-kb
description: >-
  Personal high-craft Visual & UI Knowledge Base and Project UI-Kit Architect skill
  (zlz3907/ai-ui-kb, v2.3 · 38 demos). Use whenever: (1) the user asks to select/recommend
  a tailored set of UI components & ecosystem libraries for a project from one sentence of
  requirements ("帮我选一套适合这个项目的组件库"), or (2) designing, generating, or refactoring
  BI dashboards, executive cockpits, ERP tables, Enterprise WeChat (企微) AI apps, forms,
  buttons, overlays, or mobile H5 interfaces in Vue 3 + Tailwind v4, React + Tailwind, or Vanilla.
---

# ai-ui-kb — Visual Consensus & Project UI-Kit Architect Skill (v2.3)

This skill connects any coding session to the user's curated open-source visual knowledge base (**`zlz3907/ai-ui-kb`**, local path `/Users/zhonglizhi/workspace/ai-ui-kb`, remote `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/`).

## Source of Truth Files
- **Structured Selection Manifest**: `registry.json` (every demo includes `aesthetic`, `bestFor`, `avoidWhen`, `pairsWith`, `reusableParts`, `scenarios`, `tokens`, `interactions`)
- **Curated External Ecosystem Standards**: `guidelines/ecosystem-standards.md` (Icon libs: Tabler / Lucide / Phosphor; Headless engines: TanStack Table / Reka UI / Zod; Charts: Inline SVG / ECharts; Motion)
- **W3C DTCG Design Tokens**: `tokens/tokens.css` & `tokens/design-tokens.json`
- **10 Mandatory Anti-Patterns**: `guidelines/anti-patterns.md`
- **Master AI Index**: `llms.txt`

---

## Mode A: One-Sentence Project UI-Kit Architect (一句话选型 → 生成项目专属组件库)

Trigger this mode whenever the user describes a project's domain/goals and asks you to pick suitable components or form a project-specific UI kit:

1. **Inspect `registry.json` & `guidelines/ecosystem-standards.md`** (prefer local `/Users/zhonglizhi/workspace/ai-ui-kb/` when available; otherwise fetch from GitHub raw).
2. **Match Strictly Using Selection Metadata**:
   - Lock **1 Dominant Aesthetic** and **1–2 Full-Page Blueprints (`TPL-*`)** whose `bestFor` fits the project and whose `avoidWhen` is NOT violated. Never mix conflicting styles (e.g., never pair Neo-Brutalist `07` with a CFO cockpit `TPL-3`/`TPL-5`).
   - Select **4–8 Complementary Components** leveraging `pairsWith` and `reusableParts` across core functional slots: **Data/Table**, **Form/Filter**, **Buttons/Controls**, **Navigation**, **Overlays/Feedback**, and **AI/Motion**.
   - Recommend the matching **Ecosystem Standards** from `guidelines/ecosystem-standards.md` (1 primary Icon library + stroke-width rule, Headless Table/Form/Primitive engine, Chart strategy).
3. **Output a Concise Project UI-Kit Proposal**:
   - **主视觉基调**：选定的流派、核心 Token 与推荐图标/图表标准；
   - **入选组件与模板清单（表格）**：短码（如 `TPL-3`, `DV-4`, `CT-3`, `CT-4`, `OV-4`, `FX-2`）| 承担的业务功能 | 可直接拆解的 `reusableParts`；
   - **一键落地命令**：直接给出针对该项目的 `npx github:zlz3907/ai-ui-kb init --stack ...` 和 `add <codes...> --snippet --with-tokens` 命令；
   - 询问用户确认后，**直接帮项目初始化底座、拉取选定组件并生成项目级 `UI-KIT.md`（或 Vue 3 / React SFC）**。

---

## Mode B: Direct UI Implementation & Refactoring (38 Demos Quick-Pick Map)

### Full-Page Blueprints (`templates/`)
- **`TPL-1`**: ERP Dense Master-Detail Workspace (compact/standard density, batch bar, approval drawer)
- **`TPL-2`**: Enterprise WeChat (企微) AI Collab & Hardware Monitor Console
- **`TPL-3`**: **Fey Dark Financial Terminal** (68/32 hero curve, Alpha benchmark overlay, Range Scrubber, capital pools, settlement tape)
- **`TPL-4`**: **Dieter Rams × Teenage Engineering Industrial Cockpit** (matte aluminum, OLED scope, 4-ch 16-seg VU meters, rotary dial, 70-LED rack matrix with cool/isolate controls, safety-orange threshold fader, event tape)
- **`TPL-5`**: **Swiss Editorial What-If BI Sandbox** (box-free black rules, live SVG profit-bridge waterfall, 3 What-If levers, clickable 2D CFO sensitivity matrix, live BU P&L table)
- **`TPL-6`**: **Apple Spatial Asymmetric Bento Cockpit** (dark obsidian concentric 3-ring anchor, velocity spline, 84-day heatmap, ring-linked milestones, pod leaderboard)

### Specialty Components (`components/`)
- **Data-Viz & Tables (`data-viz/DV-1..DV-4`)**: `DV-1` Deployment Topology, `DV-2` Smart Telemetry Table, `DV-3` Hardware & GPU Monitor, **`DV-4` Inline-Editable & Grouped Matrix Table**
- **Buttons, Forms & Controls (`h5-controls/CT-1..CT-4`)**: `CT-1` Signature Motion Buttons & Segmented, `CT-2` Floating-Label Breathing Form, **`CT-3` Smart Multi-Select Combobox & Filter Tokens**, **`CT-4` Hold-to-Confirm Danger Button, Precision Stepper, Split Button & LED Switches**
- **Overlays & Feedback (`h5-overlays/OV-1..OV-4`)**: `OV-1` Draggable Bottom Sheet, `OV-2` Glass ActionSheet, `OV-3` Dynamic Island Toast, **`OV-4` Frosted Context Menu, Metric Popover & Spring Dialog**
- **Trending Motion FX (`motion-fx/FX-1..FX-6`)**: `FX-1` Spotlight Bento, `FX-2` Command Palette `⌘K`, `FX-3` Rolling Number Ticker, `FX-4` Liquid Glass 2.0 Pill, `FX-5` BlurText + Animated List, `FX-6` 3D Swipe Card Deck
- **AI-Native (`h5-ai/AI-1..AI-4`)**: `AI-1` Thinking & Citation Stream, `AI-2` Multimodal Voice Bar, `AI-3` Shimmer Skeleton, `AI-4` Multi-Agent Approval Board
- **Navigation (`h5-navigation/NV-1..NV-3`)**: `NV-1` Floating Safe-Area Dock, `NV-2` Scroll-Aware Frosted Header, `NV-3` Spring Capsule TabBar
- **Trendy H5 Cards (`h5-cards/01..07`)**: `01` Glassmorphism, `02` Editorial Magazine, `03` Light Bento, `04` Soft Ceramic, `05` Skeuomorphic Ticket, `06` Obsidian Gold VIP, `07` Neo-Brutalist

---

## Non-Negotiable Quality Guardrails
1. **Zero AI Slop**: Never default to purple-blue neon gradients, card-in-card shadow fatigue, or glowing sci-fi radar rings.
2. **W3C DTCG Tokens First**: Reuse `--kb-*` variables (`tokens/tokens.css`), neutral 50–950, `--kb-chart-1..6`, and `font-variant-numeric: tabular-nums`.
3. **Zero Overflow & Alignment Bugs (`anti-patterns.md` #9–#10)**: `minmax(0, 1fr)` on Grid tracks, `min-width: 0` on text flex wrappers, `white-space: nowrap; flex-shrink: 0` on buttons/badges, `.kb-card-btn` on multi-line `<button>` cards.
4. **Mobile Ergonomics**: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `>= 44px` hit targets, `100dvh`, `env(safe-area-inset-bottom)`, pointer scroll-cancel (`> 8px`), Safari `-webkit-backdrop-filter` + `@supports` fallback, and `prefers-reduced-motion`.
