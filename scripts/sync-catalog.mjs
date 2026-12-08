#!/usr/bin/env node
/**
 * Harvests AI_UI_KB_META blocks from all HTML files in components/ and templates/,
 * merges with existing registry.json entries, sorts cleanly by filename,
 * updates registry.json (v3.0.0), and regenerates llms.txt with zero broken links.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RAW_BASE = 'https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/';

const CATEGORY_DEFS = [
  { id: 'h5-cards',      dir: 'components/h5-cards',      label: '流行风格卡片',     en: 'H5 Cards',                guidePath: 'components/h5-cards/README.md' },
  { id: 'motion-fx',     dir: 'components/motion-fx',     label: '潮流微交互与动效', en: 'Trending Motion & FX',    guidePath: 'components/motion-fx/README.md' },
  { id: 'h5-forms',      dir: 'components/h5-forms',      label: '表单与日期输入',   en: 'Forms & Date Pickers',    guidePath: 'components/h5-forms/README.md' },
  { id: 'data-viz',      dir: 'components/data-viz',      label: '表格与数据可视化', en: 'Tables & Data-Viz',       guidePath: 'components/data-viz/README.md' },
  { id: 'h5-controls',   dir: 'components/h5-controls',   label: '动效按钮与微控件', en: 'Buttons & Controls',      guidePath: 'components/h5-controls/README.md' },
  { id: 'h5-ai',         dir: 'components/h5-ai',         label: 'AI 专属组件',      en: 'AI-Native UI',            guidePath: 'components/h5-ai/README.md' },
  { id: 'h5-overlays',   dir: 'components/h5-overlays',   label: '手势弹层与反馈',   en: 'Overlays & Feedback',     guidePath: 'components/h5-overlays/README.md' },
  { id: 'h5-navigation', dir: 'components/h5-navigation', label: '导航与布局容器',   en: 'Navigation & Layout',     guidePath: 'components/h5-navigation/README.md' },
  { id: 'h5-states',     dir: 'components/h5-states',     label: '系统态与管理原语', en: 'States, Auth & Admin',    guidePath: 'components/h5-states/README.md' },
  { id: 'h5-editors',    dir: 'components/h5-editors',    label: '编辑器与代码画布', en: 'Editors & Code Canvas',   guidePath: 'components/h5-editors/README.md' },
  { id: 'h5-commerce',   dir: 'components/h5-commerce',   label: '计费交易与财资',   en: 'Commerce & Billing',      guidePath: 'components/h5-commerce/README.md' },
  { id: 'h5-collab',     dir: 'components/h5-collab',     label: '协同办公与看板',   en: 'Collab & Workflows',      guidePath: 'components/h5-collab/README.md' },
  { id: 'h5-mobile',     dir: 'components/h5-mobile',     label: '移动 H5 原生手势', en: 'Mobile H5 Native',        guidePath: 'components/h5-mobile/README.md' },
];

const regPath = path.join(ROOT, 'registry.json');
const existing = JSON.parse(fs.readFileSync(regPath, 'utf8'));

// Index existing metadata by file path
const existingByFile = new Map();
const oldCompLayer = existing.architecture.find((x) => x.id === 'components');
for (const c of oldCompLayer?.categories || []) {
  for (const it of c.items || []) existingByFile.set(it.file, it);
}
const oldTplLayer = existing.architecture.find((x) => x.id === 'templates');
for (const it of oldTplLayer?.items || []) existingByFile.set(it.file, it);

function parseMetaFromHtml(relFile) {
  const full = path.join(ROOT, relFile);
  const html = fs.readFileSync(full, 'utf8');
  const m = html.match(/<!--\s*AI_UI_KB_META\s*([\s\S]*?)-->/);
  if (!m) return null;
  try {
    return JSON.parse(m[1].trim());
  } catch (err) {
    throw new Error(`Invalid AI_UI_KB_META JSON in ${relFile}: ${err.message}`);
  }
}

function listHtml(relDir) {
  const full = path.join(ROOT, relDir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((f) => `${relDir}/${f}`);
}

function normalizeItem(meta, relFile) {
  const base = existingByFile.get(relFile) || {};
  const merged = { ...base, ...meta, file: relFile };
  if (!merged.themeSupport) {
    merged.themeSupport = merged.stageTone === 'dark' ? 'dark-only' : 'dual';
  }
  if (!merged.stageBgDark) {
    merged.stageBgDark = merged.stageTone === 'dark' ? (merged.stageBg || '#090b10') : '#090b10';
  }
  if (!merged.scenarios) merged.scenarios = [];
  if (!merged.tokens) merged.tokens = ['--kb-accent-indigo', '--kb-border-subtle', '--kb-font-mono'];
  if (!merged.interactions) merged.interactions = [];
  delete merged.category;
  return merged;
}

const newCategories = [];
let totalComps = 0;

for (const def of CATEGORY_DEFS) {
  const files = listHtml(def.dir);
  const items = [];
  for (const relFile of files) {
    const parsed = parseMetaFromHtml(relFile);
    const ex = existingByFile.get(relFile);
    if (!parsed && !ex) {
      throw new Error(`File ${relFile} has neither AI_UI_KB_META nor existing registry entry`);
    }
    items.push(normalizeItem(parsed || ex, relFile));
  }
  totalComps += items.length;
  newCategories.push({
    id: def.id,
    label: def.label,
    en: def.en,
    status: 'ready',
    guidePath: fs.existsSync(path.join(ROOT, def.guidePath)) ? def.guidePath : undefined,
    items,
  });
}

// Templates: keep curated order (existing TPL-1..4 first, then new TPL-5..10 sorted by num)
const tplFiles = listHtml('templates');
const tplItems = tplFiles.map((relFile) => {
  const parsed = parseMetaFromHtml(relFile);
  const ex = existingByFile.get(relFile);
  if (!parsed && !ex) {
    throw new Error(`Template ${relFile} missing metadata`);
  }
  return normalizeItem(parsed || ex, relFile);
});
tplItems.sort((a, b) => {
  const na = parseInt(String(a.num || '99').replace(/\D/g, ''), 10) || 99;
  const nb = parseInt(String(b.num || '99').replace(/\D/g, ''), 10) || 99;
  return na - nb;
});

const totalAll = totalComps + tplItems.length;

existing.schemaVersion = '3.1.0';
const compLayer = existing.architecture.find((x) => x.id === 'components');
compLayer.label = `组件库（${totalComps} 套）`;
compLayer.summary = `${totalComps} 套零依赖精选基准件：` + newCategories.map((c) => `${c.label} ${c.items.length}`).join(' + ') + '。';
compLayer.categories = newCategories;

const tplLayer = existing.architecture.find((x) => x.id === 'templates');
tplLayer.label = `整页模板（${tplItems.length} 套旗舰）`;
tplLayer.summary = `${tplItems.length} 套高辨识度真实业务整页模板，覆盖 BI 驾驶舱、研发迭代、财务账单、CRM 商机、知识库、指标观测、增长漏斗、AI 指令中枢与故障战情室。`;
tplLayer.items = tplItems;

fs.writeFileSync(regPath, JSON.stringify(existing, null, 2) + '\n', 'utf8');

// Regenerate llms.txt cleanly
const llmsLines = [
  '# ai-ui-kb — AI Visual & UI Knowledge Base',
  '',
  `> AI 视觉与移动端/Web UI 知识库（v3.1 · ${totalAll} 套零依赖精选范本：${totalComps} 套深度分类组件 + ${tplItems.length} 套旗舰业务整页模板 + 全量明暗双态适配 + W3C DTCG Design Tokens + 生态标准推荐 + AI 一句话项目选型 Skill & CLI + 无头 Chrome 全量像素质检）。`,
  '',
  'Repository: https://github.com/zlz3907/ai-ui-kb',
  'Live Workbench (GitHub Pages): https://zlz3907.github.io/ai-ui-kb/',
  `Raw Base URL: ${RAW_BASE}`,
  'License: MIT',
  '',
  '## Core Principles for AI Agents',
  '- Treat `tokens/tokens.css`, `registry.json`, and `components/**/*.html` as the canonical visual & interaction source of truth.',
  '- Always check `guidelines/anti-patterns.md` (10 Do / Don\'t rules) and `guidelines/ecosystem-standards.md` before outputting UI code.',
  '- Always enforce mobile ergonomics (`44px` hit target, `tabular-nums`, `minmax(0,1fr)`, `min-width:0`, `white-space:nowrap` on buttons/badges, `.kb-card-btn` on multi-line buttons, Safari `@supports` glass fallback, `prefers-reduced-motion`) and dual Light/Dark theme tokens.',
  '',
  '## Foundations, Anti-Patterns & Ecosystem Standards',
  `- [Design Tokens JSON](${RAW_BASE}tokens/design-tokens.json): W3C DTCG neutral 50–950, semantic, BI chart palette, typography scale, 4px spacing, breakpoints, radii, elevation, z-index, opacity, blur, and motion physics.`,
  `- [Design Tokens CSS](${RAW_BASE}tokens/tokens.css): Drop-in \`--kb-*\` CSS custom properties, dark mode overrides, glassmorphism/tactile/card-btn utilities, and reduced-motion rules.`,
  `- [AI UI Anti-Patterns (Do / Don't)](${RAW_BASE}guidelines/anti-patterns.md): 10 concrete Do / Don't guardrails preventing AI slop, overflow wraps, and native button alignment traps.`,
  `- [Ecosystem & Craft Standards](${RAW_BASE}guidelines/ecosystem-standards.md): Curated external standards for Icons (Tabler / Lucide / Phosphor / Iconify), Headless Tables (TanStack Table), Forms & Primitives (Reka UI / Radix / Zod), Charts, and Motion.`,
  `- [Mobile H5 Interaction Patterns](${RAW_BASE}interactions/mobile-h5-patterns.md): Touch press scroll-cancel (>8px), rAF 3D tilt, Safari glass fallback, 60fps mobile baselines.`,
  '',
];

for (const cat of newCategories) {
  llmsLines.push(`## Components — ${cat.en} / ${cat.label} (${cat.items.length} Demos)`);
  if (cat.guidePath) {
    llmsLines.push(`- [${cat.en} Guide](${RAW_BASE}${cat.guidePath})`);
  }
  for (const it of cat.items) {
    const desc = it.bestFor || (it.scenarios || []).join(' / ');
    llmsLines.push(`- [${it.num} ${it.en}](${RAW_BASE}${it.file}): ${it.name}${desc ? ' — ' + desc : ''}`);
  }
  llmsLines.push('');
}

llmsLines.push(`## Templates — Flagship Full-Page Blueprints (${tplItems.length} Demos)`);
llmsLines.push(`- [Templates Guide](${RAW_BASE}templates/README.md)`);
for (const it of tplItems) {
  const desc = it.bestFor || (it.scenarios || []).join(' / ');
  llmsLines.push(`- [${it.num} ${it.en}](${RAW_BASE}${it.file}): ${it.name}${desc ? ' — ' + desc : ''}`);
}
llmsLines.push('');

llmsLines.push(
  '## Framework Adapters & AI Distribution',
  `- [Adapters Overview](${RAW_BASE}adapters/README.md)`,
  `- [Headless Interaction Primitives JS](${RAW_BASE}adapters/headless/interactions.js)`,
  `- [Headless Interaction Types](${RAW_BASE}adapters/headless/interactions.d.ts)`,
  `- [Tailwind CSS v4 Theme](${RAW_BASE}adapters/tailwind/tailwind-theme.css)`,
  `- [Tailwind CSS v3 Preset](${RAW_BASE}adapters/tailwind/tailwind.preset.js)`,
  `- [Vue 3 Composables & Directive](${RAW_BASE}adapters/vue3/composables.ts)`,
  `- [Vue 3 Reference SFC](${RAW_BASE}adapters/vue3/ObsidianVipCard.vue)`,
  `- [Installable Agent Skill](${RAW_BASE}skills/ai-ui-kb/SKILL.md)`,
  `- [Zero-Dependency CLI](${RAW_BASE}bin/ai-ui-kb.mjs)`,
  `- [Structured Component Registry](${RAW_BASE}registry.json)`,
  `- [AI System Prompts & Cursor Rules](${RAW_BASE}prompts/ai-system-prompt.md)`,
  `- [Interactive Workbench Gallery](${RAW_BASE}index.html)`,
  ''
);

fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsLines.join('\n'), 'utf8');

console.log(`✓ Synced registry.json (v3.1.0) & llms.txt: ${totalAll} total demos (${totalComps} components across ${newCategories.length} categories + ${tplItems.length} flagship templates)`);
for (const c of newCategories) {
  console.log(`  - ${c.label.padEnd(10)} (${c.id.padEnd(13)}): ${c.items.length}`);
}
console.log(`  - 旗舰整页模板   (templates    ): ${tplItems.length}`);
