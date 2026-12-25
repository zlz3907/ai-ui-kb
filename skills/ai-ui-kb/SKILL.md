---
name: ai-ui-kb
description: >-
  Bilingual (EN / 中文) high-craft Visual & UI Knowledge Base and Project UI-Kit Architect skill
  (zlz3907/ai-ui-kb, v3.6 · 287 curated zero-dependency dual-theme demos with 5-dimension Industry/Audience/Platform/Density/Aesthetic taxonomy & DevExpress-grade ERP Power Grid suite). Use whenever: (1) the user asks to
  select/recommend a tailored set of UI components & ecosystem libraries for a project
  from a brief description ("pick a UI kit for this project" / "帮我选一套适合这个项目的组件库"), or (2) designing,
  generating, or refactoring BI dashboards, executive cockpits, DevExpress-grade ERP power grids/trees/filter editors, full-spectrum
  forms/date-pickers, editors/code canvases, commerce/billing flows, collab/kanban tools,
  mobile H5 gestures, AI-native workflows, controls, overlays, navigation, or system states
  in Vue 3 + Tailwind v4, React + Tailwind, or Vanilla with full Light/Dark theme support.
---

# ai-ui-kb — Visual Consensus & Project UI-Kit Architect Skill (v3.6 · 287 Demos · 8 Locales)

This skill connects any AI coding agent (**Antigravity, Claude Code, Cursor, Codex**) to the open-source visual & UI knowledge base (**`zlz3907/ai-ui-kb`**, remote `https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/`, live bilingual workbench `https://zlz3907.github.io/ai-ui-kb/?lang=en` / `?lang=zh`).

> **Language Rule**: Always respond, propose UI kits, and generate component UI copy in the **user's language** (English when prompted in English, Chinese when prompted in Chinese). When invoking the CLI for English users, append `--lang en`.

## Source of Truth Files
- **Structured Selection Manifest (287 Demos + 5-Dim Taxonomy)**: `registry.json` — includes top-level `taxonomy` dictionary (`industries`, `audiences`, `platforms`, `density`, `aesthetics`), `latestUpdatedAt` / `latestBatchCount` (powering gallery default **updatedAt desc** sorting & auto-rotating `NEW` badge), and every component/template carries `industries[]`, `audiences[]`, `platforms[]`, `density`, normalized `aesthetic`, `bestFor`, `avoidWhen`, `pairsWith`, `reusableParts`, `themeSupport` (`dual` | `dark-only`), `scenarios`, `tokens`, `interactions`, and `updatedAt`.
- **Curated External Ecosystem Standards**: `guidelines/ecosystem-standards.md` (Icons: Tabler / Lucide / Phosphor / Iconify; Headless Tables: TanStack Table v8; Forms & Primitives: Reka UI / Radix / Zod; Charts: Inline SVG / ECharts; Motion).
- **W3C DTCG 2025.10 Design Tokens (Format + Resolver)**: `tokens/design-tokens.resolver.json` + `tokens/design-tokens.json` + `tokens/themes/{light,dark}.tokens.json` → compiled into `tokens/tokens.css`.
- **12 Mandatory Anti-Patterns (incl. Anti-AI-Slop Craft Redlines)**: `guidelines/anti-patterns.md`.
- **Master AI Index**: `llms.txt`.

---

## Mode A: One-Sentence Project UI-Kit Architect (一句话选型 → 生成项目专属组件库)

Trigger this mode whenever the user describes a project's domain/goals and asks you to pick suitable components or assemble a project-specific UI kit:

1. **Inspect `registry.json` (`taxonomy` + items) & `guidelines/ecosystem-standards.md`** (read locally from `/Users/zhonglizhi/workspace/ai-ui-kb/` when available; otherwise fetch from GitHub raw).
2. **Lock the 5-Dimension Taxonomy Profile FIRST (Zero Cross-Industry Mismatch)**:
   - **`industries`**: `fintech` | `enterprise-erp` | `ai-devtools` | `industrial-ops` | `commerce` | `collab-saas` | `consumer-media` | `universal`
   - **`audiences`**: `executive` | `operator` | `developer` | `employee` | `consumer`
   - **`platforms`**: `desktop` | `mobile-h5` | `wecom` | `cockpit`
   - **`density`**: `high` | `medium` | `editorial`
   - **`aesthetic`**: `linear-minimal` | `stripe-fintech` | `swiss-editorial` | `fey-dark-terminal` | `braun-industrial` | `apple-bento` | `spatial-glass` | `expressive-craft`
3. **Filter & Assemble Strictly From the Matched Pool**:
   - Lock **1 Dominant Aesthetic** and **1–2 Flagship Blueprints (`TPL-1..TPL-21`)** matching the locked 5-dim profile whose `bestFor` fits and whose `avoidWhen` is NOT violated.
   - Pick **6–10 Complementary Components** leveraging `pairsWith` and `reusableParts` across core functional slots: **Forms (`FM-1..26`)**, **Tables & Data-Viz (`DV-1..31`)**, **Controls (`CT-1..18`)**, **Overlays (`OV-1..18`)**, **Navigation (`NV-1..18`)**, **System States (`ST-1..18`)**, **Editors (`ED-1..17`)**, **Commerce (`CM-1..18`)**, **Collab (`CL-1..18`)**, **Mobile H5 (`MB-1..17`)**, **AI (`AI-1..21`)**, and **Motion/Cards (`FX-1..21`, `01..18`)**.
   - Attach curated **Ecosystem Standards** (1 Icon library + stroke-width rule, Headless Table/Form/Primitive engine, Chart strategy).
4. **Output a Concise Project UI-Kit Proposal** (starting with the locked 5-dim profile) + ready-to-run `npx github:zlz3907/ai-ui-kb init --stack ...` & `add <codes...> --snippet --with-tokens` commands; once approved, bootstrap the project's local component library immediately.

---

## Mode B: Complete v3.6 Catalog Map (287 Zero-Dependency CI-Verified Demos)

### 22 Flagship Full-Page Blueprints (`templates/TPL-1..TPL-22`)
- **`TPL-1`**: Fey-Inspired Dark Financial Terminal (`fey-financial-cockpit.html`, dark-only)
- **`TPL-2`**: Braun × Teenage Engineering Industrial Telemetry Cockpit (`industrial-telemetry-cockpit.html`, dual)
- **`TPL-3`**: Swiss Editorial What-If BI Financial Sandbox (`swiss-editorial-bi-sandbox.html`, dual)
- **`TPL-4`**: Apple Spatial Asymmetric Bento Cockpit (`spatial-bento-cockpit.html`, dual)
- **`TPL-5`**: Linear-Style Sprint & Issue Command Workspace (`linear-sprint-workspace.html`, dual)
- **`TPL-6`**: Stripe-Style Revenue & Billing Operations Hub (`stripe-revenue-billing-hub.html`, dual)
- **`TPL-7`**: Vercel-Style Deployment Pipeline & Edge Observability (`vercel-deploy-observability.html`, dual)
- **`TPL-8`**: Attio-Style Enterprise CRM Deal Pipeline (`attio-crm-deal-pipeline.html`, dual)
- **`TPL-9`**: SRE Incident & SLA War Room Cockpit (`warroom-sla-incident-cockpit.html`, dark-only)
- **`TPL-10`**: Mercury-Style Multi-Account Corporate Treasury (`mercury-treasury-accounts.html`, dual)
- **`TPL-11`**: Notion × Craft Minimal Knowledge Wiki Workspace (`notion-knowledge-wiki.html`, dual)
- **`TPL-12`**: Grafana × Datadog Live Metrics Explorer (`grafana-metrics-explorer.html`, dark-only)
- **`TPL-13`**: PostHog-Style Product Funnel & Cohort Analytics (`posthog-product-analytics.html`, dual)
- **`TPL-14`**: Raycast × Arc AI Desktop Command Hub (`raycast-ai-command-hub.html`, dark-only)
- **`TPL-15`**: Configurable Progressive ERP Power Grid & Master-Detail Workbench (`erp-power-grid-workbench.html`, 3-tier presets + 12 orthogonal modules, banded headers, L/R pin, lookup writeback, validation, export/print, dual)
- **`TPL-16`**: AI Agent Ops, Traces & Eval Console (`ai-agent-ops-eval-console.html`, trace stream, span waterfall, eval comparison matrix, guardrail switches, dual)
- **`TPL-17`**: Customer Support Inbox & SLA Desk (`customer-support-sla-inbox.html`, 3-column queue + SLA countdown, public/internal reply composer with AI draft, CRM ARR context, dual)
- **`TPL-18`**: Enterprise Procurement & Spend Approval Hub (`enterprise-procurement-approval-hub.html`, spend KPIs, budget-impact bar, quote comparison table, 4-step approval chain, batch approve, dual)
- **`TPL-19`**: Enterprise IAM, SSO & Compliance Center (`enterprise-iam-compliance-center.html`, SOC 2 / ISO 27001 / MLPS compliance KPIs, remediable control list, MFA/SSO policy toggles, live security audit stream, dual)
- **`TPL-20`**: Recruiting Pipeline & Interview Scorecard Desk (`recruiting-pipeline-interview-desk.html`, multi-role ATS pipeline KPIs, filterable candidate queue, 4-dim competency scorecard, interviewer feedback, stage advance/archive, dual)
- **`TPL-21`**: Developer API Portal & Usage Telemetry Console (`api-developer-portal-console.html`, prod/sandbox switch, 24h/7d/30d throughput chart, masked API keys vault with revoke/restore, webhook replay queue, dual)
- **`TPL-22`**: Desktop ERP MDI Application Shell & Voucher Workbench (`desktop-erp-mdi-workspace.html`, account book/period bar, collapsible module rail, closable multi-tab workspace, master-detail voucher inspector, inline PO editor, batch approval queue, bottom status bar, dual)

### 13 Deep Component Categories (265 Demos)
- **`FM` Forms & Date Pickers (`components/h5-forms/` · `FM-1..27`)**: Breathing Form, Multi-Select Combobox, Currency/Textarea/OTP, Radio/Checkbox/Select/Upload, Cross-Year/Month Date Range Picker (`FM-5`), Inline Edit, Masked Card/Luhn, Intl Phone, Color Token Picker, Cron Builder, `@Mention /Slash` Composer, Multi-Step Wizard, Signature & Seal Pad, Cascader, Time-Slot Booking Grid, URL Slug & KV Builder, Dual-List Transfer Picker, Timezone Date-Time, Visual Rule Builder, Image Aspect Crop, Smart Address Parser, KYC Stepper, **16-Operator Tree Filter Editor (`FM-23`)**, Batch Import Progress & Error Mapper (`FM-24`), Keyboard Shortcut Recorder & Conflict Field (`FM-25`), IP / CIDR Allowlist Rule Editor (`FM-26`), **ERP Master-Detail Voucher & Line-Item Entry Form (`FM-27`)**.
- **`DV` Tables & Data-Viz (`components/data-viz/` · `DV-1..31`)**: Deployment Topology, Smart Data Table, GPU Telemetry, Inline Editable Pivot Table, ERP Batch Approval Table, Tree-Grid Hierarchy, Sticky Financial Ledger, Spec Diff Matrix, Conversion Funnel, Cohort Heatmap, Radar Chart, Sankey Flow, Gantt Timeline, Live ANSI Log Viewer, Bullet Gauge Strip, Treemap, Candlestick OHLC, Box-Plot Distribution, Stacked Area, Arc Gauge Cluster, Region Bubble Map, Correlation Matrix, Sparkline Wall, SLA Latency Histogram, **DevExpress-Grade N-Level Drag-Grouping / Merge / Dynamic Summary Power Grid (`DV-25`)**, **Compact Accounting & Category Tree (`DV-26`)**, **Multi-Style Server Fleet Monitor Wall — Oscilloscope / Blade Rack / Swiss Ring (`DV-27`)**, Dual-Axis Bar & Line Combo Chart (`DV-28`), Drilldown Donut Breakdown (`DV-29`), Regional Breakdown & Share Ranking Card (`DV-30`), SLO Error Budget & Burn-Rate Card (`DV-31`).
- **`CT` Buttons & Controls (`components/h5-controls/` · `CT-1..18`)**: Shimmer/Morph Buttons, Hold-to-Confirm/Stepper/Split/LED, Copy Morph, Dual-Range Histogram Slider, Braun Rotary Dial, Speed Dial FAB, Reaction Counter Pills, Shortcut Keycap Toolbar, Density Toggle, NPS Rating Bar, Abortable Async Progress, Filter Bar Reset, Destructive Typed Confirm, Magnetic CTA, Precision Audio Waveform & Transcript Bar (`CT-15`), Appearance & Density Control Panel (`CT-16`), Floating Canvas Zoom & Tool Dock (`CT-17`), BI Date Range & Comparison Control Bar (`CT-18`).
- **`CD` Visual Style Cards (`components/h5-cards/` · `01..18`)**: Glassmorphism, Editorial Magazine, Soft Bento, Tactile Ceramic, Ticket Stub, Obsidian Gold VIP, Neo-Brutalist, Pricing Switcher, KPI Spark Strip, Corporate Virtual Card, Changelog, Integration Plugin Card, Contract Preview, ROI Case Study, SaaS Landing Hero & Bento (`CD-15`), Feature Comparison Matrix & FAQ Accordion (`CD-16`), Executive Quarter OKR & Confidence Card (`CD-17`), Enterprise SLA Uptime & Credit Guarantee Card (`CD-18`).
- **`FX` Trending Motion & FX (`components/motion-fx/` · `FX-1..22`)**: Spotlight Bento, ⌘K Command Palette, Odometer, Liquid Glass, BlurText Stream, 3D Swipe Card Deck, Infinite Marquee, macOS Dock, Text Scramble, Spring Accordion, Before/After Compare Slider, Reading TOC Progress, Multiplayer Cursors, Animated Beam Pipeline, Magnetic Spotlight Grid, Liquid Morph Pill Tabs, Isometric Architecture Stack, Split-Flap Odometer, Elastic Pull-to-Refresh, Kinetic Type Mask Reveal, Kinetic Benchmark Comparison Bars (`FX-21`), **2027 Desktop App Launch Splash & Boot Sequence (`FX-22`)**.
- **`AI` AI-Native UI (`components/h5-ai/` · `AI-1..21`)**: Thinking Stream, Multimodal Composer, Shimmer Skeleton, Multi-Agent Collab Board, Diff Hunk Reviewer, Tool-Call Trace Timeline, Model Param Switcher, Inline Copilot Bar, Multi-Model Arena, Artifact Split Preview, Prompt Template Gallery, Confidence & Guardrail Card, Context Token Budget Bar, Multi-Agent Swarm Graph, RAG Citation Drawer, Voice Realtime Orb, Hybrid BM25+Vector Search, Eval Rubric Scorecard, Multi-Session AI Chat Workspace (`AI-19`), RAG Knowledge Ingestion & Chunk Manager (`AI-20`), AI Guardrail & PII Redaction Inspector (`AI-21`).
- **`OV` Overlays & Feedback (`components/h5-overlays/` · `OV-1..21`)**: Draggable Bottom Sheet, Glass Action Sheet, Dynamic Island Toast, Glass Context Menu/Popover/Modal, Sonner Stacked Toasts, Spotlight Onboarding Tour, Slide-Over Inspector Drawer, Keyboard Shortcuts Modal, Notification Center, Hover Entity Preview, Status Banners, Floating Bulk Action Bar, Form Modal & Destructive Confirm Dialog (`OV-13`), Image Gallery & Lightbox Viewer (`OV-14`), Global Search & Recent Entities Spotlight (`OV-15`), Batch Export & Job Progress Modal (`OV-16`), Share & Link Permissions Modal (`OV-17`), Privacy & Cookie Preferences Modal (`OV-18`), **ERP Bulk Spreadsheet Import & Row Validation Wizard (`OV-19`)**, **ERP Voucher Print Preview & Paper Layout Modal (`OV-20`)**, **2027 Desktop ERP Notification Inbox & Live Toast Stack (`OV-21`)**.
- **`NV` Navigation & Layout (`components/h5-navigation/` · `NV-1..18`)**: Floating Safe Dock, Scroll-Reveal Header, Capsule TabBar, Linear Collapsible Rail, Overflow Breadcrumbs, Approval Stepper, Resizable Split Pane, Smart Pagination, Workspace/Org Switcher, Tree File Explorer, 60-Day Uptime Bar, Mobile Segmented Subnav, Multi-Tab Workspace Bar (`NV-13`), Settings Shell & Unsaved Bar (`NV-14`), TopNav Mega Menu Bar (`NV-15`), Three-Column Docs Reader Shell (`NV-16`), Workspace Context Header & View Switcher (`NV-17`), Stepped Onboarding Progress Rail (`NV-18`).
- **`ST` States, Auth & Admin (`components/h5-states/` · `ST-1..19`)**: Empty Search States, Editorial 403/404/500, Skeleton Loader Pack, Passkey/SSO Auth, Audit Trail Feed, RBAC Permission Matrix, API Key Manager, Webhook Inspector, Quota Billing Meter, Setup Checklist, Avatar Presence Stack, Offline Sync Pill, Detail Page Header & Description List (`ST-13`), Notification Preferences & Channel Matrix (`ST-14`), Service Status & Incident Timeline (`ST-15`), Active Sessions & Device Security (`ST-16`), Feature Flags & Gradual Rollout Console (`ST-17`), Data Retention & Privacy Policy Card (`ST-18`), **2027 Enterprise Auth Suite: Login · 2-Step Register · 3-Step Recovery · MFA (`ST-19` + `adapters/headless/auth-flow-engine.js` & `adapters/vue3/auth-flow/`)**.
- **`ED` Editors & Code Canvas (`components/h5-editors/` · `ED-1..17`)**: Markdown Split Editor, Code Block Tabs/Diff, JSON Tree Inspector, SQL Workbench, Formula Variable Builder, Workflow Node Canvas, Inline Comment Thread, CSV Paste Column Mapper, Email Block Composer, Regex Live Tester, Slash Block Editor, JSON Schema Designer, REST API Playground & Inspector (`ED-13`), Environment Variables & Secrets Editor (`ED-14`), Cron Schedule Expression Builder (`ED-15`), Webhook Payload & Signature Tester (`ED-16`), GraphQL Query & Variables Playground (`ED-17`).
- **`CM` Commerce & Billing (`components/h5-commerce/` · `CM-1..18`)**: Seat Pricing Calculator, Proration Upgrade Diff, Stripe Checkout, Order Fulfillment Tracker, Multi-Currency FX Wallet, Swiss Tax Invoice, Payment Method Vault, Usage Tiered Rate Card, Mini-Cart Drawer, Refund/Dispute Resolver, License Key Activation, Promo Voucher Selector, Printable A4 Invoice & Document Sheet (`CM-13`), E-Commerce SKU Variant Matrix Selector (`CM-14`), Subscription Billing History & Invoice Table (`CM-15`), Enterprise Quote-to-Order & Sign-Off Card (`CM-16`), Credits Top-Up & Auto-Recharge Card (`CM-17`), Seat & Add-On Subscription Summary Card (`CM-18`).
- **`CL` Collab & Workflows (`components/h5-collab/` · `CL-1..18`)**: Compact Kanban Board, Weekly Schedule & Conflicts, Team Chat Thread, Meeting Action Extractor, OKR Alignment Tree, Team Decision Poll, Approval Inbox Queue, Shared Asset Vault, Linear Issue Triage Row, Daily Standup Check-In, Capacity Workload Matrix, Feature Upvote Roadmap, Document Version History & Snapshot Restore (`CL-13`), On-Call Rotation & Escalation Schedule (`CL-14`), Release Notes & Changelog Publisher (`CL-15`), Meeting Time-Slot Poll & Lock Card (`CL-16`), Launch Readiness & Sign-Off Checklist (`CL-17`), PR Code Review & CI Checks Gate Card (`CL-18`).
- **`MB` Mobile H5 Native (`components/h5-mobile/` · `MB-1..17`)**: Swipeable Card Deck, iOS Action Sheet, A–Z Indexed Contacts, Floating Dock TabBar, Voice Waveform Bubble, Story Progress Carousel, 6-Digit PIN Keypad, Mobile Filter Drawer, Sticky Checkout Bar, Long-Press Context Preview, Mobile Cell Group & Wheel Picker (`MB-11`), Mobile Approval Detail & Sign-off Bar (`MB-12`), Mobile Multi-Photo Uploader & Reorder Grid (`MB-13`), WeCom Field Check-In Card (`MB-14`), Mobile Live Delivery & Courier Tracker (`MB-15`), Mobile Expense Receipt & Claim Card (`MB-16`), Mobile Split-Bill & Settlement Sheet (`MB-17`).

---

## Non-Negotiable Quality Guardrails
1. **Zero AI Slop & Boutique Craft Gates (`anti-patterns.md` #12, enforced by `npm run audit`)**: Never default to purple-blue neon gradients, card-in-card shadow fatigue, cliché placeholder brands (`Lumina`/`Nexus`/`Acme`/`星曜`/`北辰`/`青川`), generic placeholder copy (`Lorem ipsum`/`foo@bar`/`example.com`), real personal names, or native OS emojis used as UI chrome (use crisp monochrome inline SVGs instead). Every dual-theme demo must have zero dead `html[data-theme="dark"]` selectors.
2. **W3C DTCG 2025.10 Single Source & WCAG 2.1 AA**: Reuse `--kb-*` variables (`tokens/tokens.css`, compiled from `tokens/design-tokens.resolver.json`), never hand-copy duplicated hex/duration/shadow constants in UI code, provide Light + Dark adaptation (except `dark-only` cockpits), and enforce `>= 4.5:1` text contrast (`1.4.3`), `>= 3:1` interactive borders/focus-ring/charts (`1.4.11`), visible `:focus-visible` (`2.4.7`; never `outline: none`/`0`), 100% `prefers-reduced-motion`, and semantic ARIA attributes across all 287 demos.
3. **Zero Overflow, Layout & Select Alignment Bugs (`anti-patterns.md` #9–#11)**: Use `minmax(0, 1fr)` on Grid tracks and `min-width: 0` + `overflow-wrap: anywhere` on Flex/Grid text children; target `.row > div:first-child` (never broad `> div` that traps `.actions` at 50/50); stack/wrap on `<= 640px` with `>= 20%` width headroom for long i18n copy at `375px`; parameterize variable-count horizontal strips with `repeat(var(--n), minmax(0, 1fr))`; put `white-space: nowrap; flex-shrink: 0` on buttons/badges, `.kb-card-btn` on `<button>` cards, and `.kb-select` / custom popover select instead of bare native `<select>`.
4. **Mobile Ergonomics**: `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `>= 44px` hit targets, `tabular-nums`, `100dvh`, `env(safe-area-inset-bottom)`, pointer scroll-cancel (`> 8px`), Safari `-webkit-backdrop-filter` + `@supports` fallback, and `prefers-reduced-motion`.
