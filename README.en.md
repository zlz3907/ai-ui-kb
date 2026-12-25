<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-wordmark-dark.svg" />
    <img src="./assets/logo-wordmark-light.svg" alt="AUK" width="212" height="60" />
  </picture>
</p>

# AUK — Agent UI/UX Knowledge Base (Runnable UI/UX for Coding Agents)

[中文文档](./README.md) · [Browse demos](https://zlz3907.github.io/ai-ui-kb/?lang=en#overview) · [Agent Skill](./skills/ai-ui-kb/SKILL.md) · [llms.txt](./llms.txt) · [Brand guidelines](./TRADEMARKS.md)

**Give your coding agent a working example and a test it can run.** Pick from 262 component demos and 22 full-page templates. Inspect the HTML or adapt the logic to your existing app.

### Try it in your browser — find four out-of-stock items

[Open the ERP grid](https://zlz3907.github.io/ai-ui-kb/templates/erp-power-grid-workbench.html?lang=en), switch to **Inventory Query**, enable **Filter Row**, then type `=0` under **Available Qty**. You should see **4 of 36** records. Blank values, 10 and 20 should all be excluded.

[![ERP grid with sales and inventory views, shown in Chinese](./thumbs/light/tpl-15-erp-power-grid-workbench.webp)](https://zlz3907.github.io/ai-ui-kb/templates/erp-power-grid-workbench.html?lang=en)

Copy this prompt into a coding agent with GitHub access

> Read https://github.com/zlz3907/ai-ui-kb/blob/main/adapters/headless/erp-grid-engine.js and use its numeric filtering behavior in our existing inventory table. Add a test with 0, 10, 20 and null. Filtering by =0 should return only the first row. Clearing the filter should restore all four. Run the test and report the result.

[Vue 3 example](./adapters/vue3/erp-grid/ErpDataGridExample.vue) · [Regression tests](./scripts/test-erp-grid.mjs) · [AI diff review](https://zlz3907.github.io/ai-ui-kb/components/h5-ai/05-ai-diff-hunk-reviewer.html?lang=en) · [Mobile filter drawer](https://zlz3907.github.io/ai-ui-kb/components/h5-mobile/08-mobile-filter-drawer.html?lang=en) · [Share feedback](https://github.com/zlz3907/ai-ui-kb/issues/new)

---

## Key Highlights
- **284 running examples** across 13 component categories and 22 full-page templates. Most support light and dark themes. Some dashboards use a fixed dark theme.
- **5-Dimension Controlled Taxonomy**: Every demo in [`registry.json`](./registry.json) is tagged by **`industries` (8)** × **`audiences` (5)** × **`platforms` (4)** × **`density` (3)** × **`aesthetics` (8)**, plus `bestFor`, `avoidWhen`, `pairsWith`, and `reusableParts`.
- **DevExpress-Grade Modern ERP Suite**: High-density enterprise benchmarks including **`TPL-15`** (ERP Power Grid Workbench), **`DV-25`** (N-level drag-to-group, cell merge, inline edit & dynamic `SUM/AVG/COUNT/MAX/MIN` summary grid), **`DV-26`** (compact accounting/category tree), and **`FM-23`** (16-operator recursive tree Filter Editor).
- **W3C DTCG 2025.10 Tokens + Headless Ecosystem Standards**: Strict [W3C DTCG 2025.10](https://www.designtokens.org/tr/2025.10/format/) 3-tier `--kb-*` tokens ([`tokens/design-tokens.json`](./tokens/design-tokens.json) compiled via `npm run tokens` into [`tokens/tokens.css`](./tokens/tokens.css)) paired with curated headless engine standards (`TanStack Table v8`, `vxe-table v4`, `AG Grid Enterprise`, `Reka UI / Radix`, `Zod`, `Tabler / Lucide / Phosphor Icons`).
- **CI-Verified Quality (`0 defects`)**: Automated Headless Chrome multi-viewport Light (`320px`) & Dark (`373px` luminance check) + 5-dimension taxonomy validation via `npm run audit`.

---

## Catalog Overview (284 Demos)

| Prefix | Category | Count | Signature Benchmarks |
| :---: | --- | ---: | --- |
| **`DV`** | **Tables & Data-Viz** (`components/data-viz/`) | **31** | N-Level Drag-Grouping Power Grid (`DV-25`), Compact Account/Category Tree (`DV-26`), Inline Pivot Table (`DV-4`), Sticky Financial Ledger (`DV-7`), Funnel, Cohort Heatmap, Sankey, Gantt, OHLC, Box-Plot, Dual-Axis Combo (`DV-28`), Donut Drilldown (`DV-29`), Regional Breakdown (`DV-30`), SLO Error Budget (`DV-31`) |
| **`FM`** | **Forms & Date Pickers** (`components/h5-forms/`) | **26** | Cross-Year/Month Date Range Picker (`FM-5`), 16-Operator Tree Filter Editor (`FM-23`), Masked Card/Luhn (`FM-7`), Color Token Picker (`FM-9`), Cron Builder (`FM-10`), Signature & Seal Pad (`FM-13`), KYC Stepper (`FM-22`), Batch Import Queue (`FM-24`), Shortcut Recorder (`FM-25`), IP/CIDR Allowlist (`FM-26`) |
| **`FX`** | **Trending Motion & FX** (`components/motion-fx/`) | **21** | Spotlight Bento, ⌘K Command Palette, Odometer, Liquid Glass, BlurText Stream, 3D Swipe Deck, Infinite Marquee, macOS Dock, Before/After Curtain, Multiplayer Cursors, Split-Flap Display, Kinetic Benchmark Bars (`FX-21`) |
| **`AI`** | **AI-Native UI** (`components/h5-ai/`) | **21** | Thinking Stream, Multimodal Composer, Diff Hunk Reviewer, Tool-Call Trace, Multi-Model Arena, Artifact Split Preview, Token Budget Bar, Multi-Agent Swarm Graph, RAG Citation Drawer, Voice Orb, Multi-Session Chat (`AI-19`), RAG Chunk Manager (`AI-20`), PII Redaction Guardrail (`AI-21`) |
| **`CD`** | **Visual Style Cards** (`components/h5-cards/`) | **18** | Glassmorphism, Editorial Magazine, Soft Bento, Tactile Ceramic, Ticket Stub, Obsidian Gold VIP, Neo-Brutalist, Pricing Switcher, KPI Spark Strip, Virtual Card, Changelog, SaaS Landing Hero (`CD-15`), Comparison & FAQ (`CD-16`), Executive OKR Card (`CD-17`), SLA Uptime Guarantee (`CD-18`) |
| **`NV`** | **Navigation & Layout** (`components/h5-navigation/`) | **18** | Floating Safe Dock, Scroll-Reveal Header, Capsule TabBar, Linear Collapsible Rail, Overflow Breadcrumbs, Approval Stepper, Resizable Split Pane, Multi-Tab Bar (`NV-13`), Settings Shell (`NV-14`), Mega Menu (`NV-15`), Docs Reader (`NV-16`), Context View Header (`NV-17`), Onboarding Progress Rail (`NV-18`) |
| **`ST`** | **States, Auth & Admin** (`components/h5-states/`) | **18** | Empty States, Editorial 403/404/500, Skeleton Pack, Passkey/SSO Auth, Audit Trail Feed, RBAC Matrix, API Key Vault, Webhook Inspector, Detail Header (`ST-13`), Notification Matrix (`ST-14`), Service Status Page (`ST-15`), Active Sessions & Devices (`ST-16`), Feature Flags Console (`ST-17`), Data Retention & Privacy (`ST-18`) |
| **`CM`** | **Commerce & Billing** (`components/h5-commerce/`) | **18** | Seat Pricing Calculator, Proration Diff, Stripe Checkout, Fulfillment Tracker, Multi-Currency FX Wallet, Swiss Tax Invoice, Tiered Rate Card, Refund Resolver, A4 Invoice (`CM-13`), SKU Matrix (`CM-14`), Billing History (`CM-15`), Quote Sign-Off (`CM-16`), Credits Top-Up & Auto-Recharge (`CM-17`), Seat & Add-On Checkout (`CM-18`) |
| **`CT`** | **Buttons & Controls** (`components/h5-controls/`) | **18** | Shimmer/Morph CTA, Hold-to-Confirm & Split Button, Dual-Range Histogram Slider, Braun Rotary Dial, Speed Dial FAB, Shortcut Keycap Bar, NPS Bar, Destructive Typed Confirm, Inline Audio Waveform Player (`CT-15`), Appearance & Density Panel (`CT-16`), Canvas Zoom & Tool Dock (`CT-17`), BI Date Compare Bar (`CT-18`) |
| **`OV`** | **Overlays & Feedback** (`components/h5-overlays/`) | **18** | Draggable Bottom Sheet, Dual-Theme Glass Action Sheet, Dynamic Island Toast, Context Menu, Sonner Stacked Toasts, Spotlight Onboarding Tour, Inspector Drawer, Notification Center, Form & Confirm Modal (`OV-13`), Lightbox (`OV-14`), Global Spotlight (`OV-15`), Batch Export Progress Modal (`OV-16`), Share & Link Permissions (`OV-17`), Privacy & Cookie Modal (`OV-18`) |
| **`MB`** | **Mobile H5 Native** (`components/h5-mobile/`) | **17** | Swipeable Card Deck, iOS Action Sheet, A–Z Indexed Contacts, Floating Dock TabBar, Voice Waveform Bubble, 6-Digit PIN Keypad, Filter Drawer, Wheel Picker (`MB-11`), Approval Sign-Off (`MB-12`), Photo Grid Uploader (`MB-13`), Field Check-In (`MB-14`), Live Delivery Tracker (`MB-15`), Expense Receipt Card (`MB-16`), Split-Bill Sheet (`MB-17`) |
| **`ED`** | **Editors & Code Canvas** (`components/h5-editors/`) | **17** | Markdown Split Editor, Code Block Tabs/Diff, JSON Tree Inspector, SQL Workbench, Formula Builder, Workflow Node Canvas, Inline Comments, CSV Column Mapper, Regex Tester, Slash Block Editor, JSON Schema, REST API Playground (`ED-13`), Env & Secrets Editor (`ED-14`), Cron Expression Builder (`ED-15`), Webhook Signature Tester (`ED-16`), GraphQL Playground (`ED-17`) |
| **`CL`** | **Collab & Workflows** (`components/h5-collab/`) | **18** | Compact Kanban Board, Weekly Schedule, Chat Thread, Meeting Action Extractor, OKR Tree, Team Poll, Approval Inbox, Asset Vault, Issue Triage, Standup, Workload Matrix, Upvote Roadmap, Doc Version History (`CL-13`), On-Call Rotation (`CL-14`), Release Notes Publisher (`CL-15`), Meeting Time-Slot Poll (`CL-16`), Launch Readiness Checklist (`CL-17`), PR Review & CI Gate (`CL-18`) |
| **`TPL`** | **Flagship Full-Page Blueprints** (`templates/`) | **21** | Fey Financial Terminal (`TPL-1`), Braun × TE Industrial Cockpit (`TPL-2`), Swiss Editorial BI Sandbox (`TPL-3`), Apple Spatial Bento (`TPL-4`), Linear Sprint (`TPL-5`), Stripe Billing (`TPL-6`), Vercel Observability (`TPL-7`), Attio CRM (`TPL-8`), SRE War Room (`TPL-9`), Mercury Treasury (`TPL-10`), Notion Wiki (`TPL-11`), Grafana Explorer (`TPL-12`), PostHog Analytics (`TPL-13`), Raycast AI Hub (`TPL-14`), Modern ERP Power Grid Workbench (`TPL-15`), AI Agent Ops & Eval Console (`TPL-16`), Customer Support Inbox & SLA Desk (`TPL-17`), Enterprise Procurement & Spend Approval Hub (`TPL-18`), Enterprise IAM, SSO & Compliance Center (`TPL-19`), Recruiting Pipeline & Interview Scorecard Desk (`TPL-20`), Developer API Portal & Usage Telemetry Console (`TPL-21`) |

---

## Quick Start (3 Zero-Friction Ways)

### 1. Install as an Agent Skill (Antigravity / Claude Code / Codex / Cursor)
```bash
mkdir -p ~/.agents/skills/ai-ui-kb
curl -fsSL https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/skills/ai-ui-kb/SKILL.md \
  -o ~/.agents/skills/ai-ui-kb/SKILL.md
```
Then simply tell your AI agent inside any project:
> *"Use `ai-ui-kb` to analyze this codebase, lock the 5-dimension taxonomy profile, and propose a tailored UI kit with `npx` commands."*

### 2. Run the inventory example locally (Node.js 18+)

From the [repository](https://github.com/zlz3907/ai-ui-kb) root, export the full grid and run its regression tests. The browser tests require Chrome or Chromium.

```bash
node bin/ai-ui-kb.mjs add TPL-15 --dir ./auk-demo
npm run test:erp-grid
```

Open `auk-demo/erp-power-grid-workbench.html` in your browser. The exported file uses Chinese labels. Select **库存查询** → **行内过滤** and enter `=0` under **可用库存**. Expect 4 of 36 rows, then 36 after clearing the filter. The [English demo](https://zlz3907.github.io/ai-ui-kb/templates/erp-power-grid-workbench.html?lang=en) loads translations from the site.

To embed the grid in an existing page, append `--snippet --with-tokens` to the export command. Paste the snippet into your HTML and link the exported `tokens.css`. To reuse just the filtering logic, see [matchColumnNumericFilter](./adapters/headless/erp-grid-engine.js).

To explore the catalog from another project, use `npx`

```bash
# Inspect the 5-dimension taxonomy dictionary
npx github:zlz3907/ai-ui-kb taxonomy --lang en

# Recommend a tailored UI kit by requirements & taxonomy flags
npx github:zlz3907/ai-ui-kb recommend "Enterprise ERP power grid + financial ledger" \
  --industry enterprise-erp --density high --lang en

# Initialize design tokens and editor rules in your project
npx github:zlz3907/ai-ui-kb init --stack vanilla
```

### 3. Interactive Workbench
Explore all 284 live demos with 5-dimension filtering, instant Light/Dark toggle, 375px phone frame preview, and 1-click AI Blueprint Cart:
- **English Workbench**: https://zlz3907.github.io/ai-ui-kb/?lang=en
- **中文工作台**: https://zlz3907.github.io/ai-ui-kb/?lang=zh

---

## License

- **Code, Demos & Tokens**: Released under the [MIT License](./LICENSE) © 2026 [zlz3907](https://github.com/zlz3907).
- **Brand Names & Logos (`AUK` / `傲刻`, `assets/`)**: Copyright © 2026 zlz3907. All Rights Reserved (excluded from MIT License — see [TRADEMARKS.md](./TRADEMARKS.md) and the [Brand & Logo Spec](https://zlz3907.github.io/ai-ui-kb/?lang=en#brand)).
