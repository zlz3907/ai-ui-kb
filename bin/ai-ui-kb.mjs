#!/usr/bin/env node
/**
 * ai-ui-kb Zero-Dependency CLI (Node 18+)
 * Commands:
 *   ai-ui-kb list
 *   ai-ui-kb add <id> [--dir ./src/ai-ui-kb] [--snippet] [--with-tokens] [--vue]
 *   ai-ui-kb prompt <id>
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RAW_BASE = 'https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/';

function readLocalOrFail(relPath) {
  const full = path.join(REPO_ROOT, relPath);
  if (fs.existsSync(full)) {
    return fs.readFileSync(full, 'utf8');
  }
  return null;
}

async function loadFile(relPath) {
  const local = readLocalOrFail(relPath);
  if (local !== null) return local;
  const res = await fetch(RAW_BASE + relPath);
  if (!res.ok) throw new Error(`Failed to fetch ${relPath}: HTTP ${res.status}`);
  return await res.text();
}

async function loadRegistry() {
  const raw = await loadFile('registry.json');
  return JSON.parse(raw);
}

function getAllItems(registry) {
  const items = [];
  const compLayer = registry.architecture.find((x) => x.id === 'components');
  for (const cat of compLayer?.categories || []) {
    if (cat.status !== 'ready') continue;
    for (const item of cat.items || []) {
      items.push({ ...item, categoryId: cat.id, categoryLabel: cat.label });
    }
  }
  const tplLayer = registry.architecture.find((x) => x.id === 'templates');
  if (tplLayer?.status === 'ready') {
    for (const item of tplLayer.items || []) {
      items.push({ ...item, categoryId: 'templates', categoryLabel: '整页模板' });
    }
  }
  return items;
}

function extractSnippet(html) {
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  const mainMatch = html.match(/<main[^>]*class="stage"[^>]*>([\s\S]*?)<\/main>/i);
  const bodyScriptMatches = [...html.matchAll(/<script>\s*(\(function[\s\S]*?)<\/script>/gi)];

  let css = (styleMatch?.[1] || '')
    .replace(/\* \{ box-sizing: border-box; margin: 0; padding: 0; \}\s*/g, '')
    .replace(/html,\s*body\s*\{[\s\S]*?\}\s*/g, '')
    .replace(/(^|\n)\s*body\s*\{[\s\S]*?\}\s*/g, '\n')
    .replace(/html\.is-embed[\s\S]*?\}\s*/g, '')
    .replace(/\.hint\s*\{[\s\S]*?\}\s*/g, '')
    .trim();

  let markup = (mainMatch?.[1] || '')
    .replace(/<p class="hint">[\s\S]*?<\/p>/gi, '')
    .trim();

  const auroraMatch = html.match(/<div class="aurora-bg"[\s\S]*?<\/div>\s*<\/div>/i);
  if (auroraMatch) markup = `${auroraMatch[0]}\n\n${markup}`;

  const js = bodyScriptMatches.map((m) => m[1].trim()).join('\n\n');

  return [
    '<!-- ai-ui-kb clean component snippet (html/body shell stripped) -->',
    `<style>\n${css}\n</style>`,
    markup,
    js ? `<script>\n${js}\n</script>` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function parseFlags(args) {
  const flags = { dir: './ai-ui-kb-components', snippet: false, withTokens: false, vue: false };
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--dir' && args[i + 1]) {
      flags.dir = args[++i];
    } else if (a === '--snippet') {
      flags.snippet = true;
    } else if (a === '--with-tokens') {
      flags.withTokens = true;
    } else if (a === '--vue') {
      flags.vue = true;
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function printHelp() {
  console.log(`
ai-ui-kb CLI (Zero-Dependency)

Usage:
  node bin/ai-ui-kb.mjs list
  node bin/ai-ui-kb.mjs add <component-id> [--dir <path>] [--snippet] [--with-tokens] [--vue]
  node bin/ai-ui-kb.mjs prompt <component-id>

Examples:
  node bin/ai-ui-kb.mjs list
  node bin/ai-ui-kb.mjs add 06-obsidian-gold-vip --with-tokens --vue
  node bin/ai-ui-kb.mjs add ai-01-thinking-stream --snippet --dir ./src/widgets
  node bin/ai-ui-kb.mjs prompt ov-01-draggable-bottom-sheet
`);
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  if (!cmd || cmd === '-h' || cmd === '--help') {
    printHelp();
    return;
  }

  const registry = await loadRegistry();
  const items = getAllItems(registry);

  if (cmd === 'list') {
    const grouped = new Map();
    for (const it of items) {
      if (!grouped.has(it.categoryLabel)) grouped.set(it.categoryLabel, []);
      grouped.get(it.categoryLabel).push(it);
    }
    console.log(`\nai-ui-kb v${registry.schemaVersion} — ${items.length} ready components:\n`);
    for (const [label, list] of grouped) {
      console.log(`  [${label}]`);
      for (const it of list) {
        const vueTag = it.adapters?.vue3 ? ' (Vue 3 SFC)' : '';
        console.log(`    • ${it.id.padEnd(32)} ${it.name}${vueTag}`);
      }
      console.log('');
    }
    return;
  }

  const { positional, flags } = parseFlags(rest);
  const query = positional[0];
  if (!query) {
    console.error('Error: please specify a component id. Run `list` to see all ids.');
    process.exit(1);
  }

  const target = items.find((it) => it.id === query || it.id.includes(query));
  if (!target) {
    console.error(`Error: component "${query}" not found. Run \`list\` to see available ids.`);
    process.exit(1);
  }

  if (cmd === 'prompt') {
    console.log(
      `请先阅读 ai-ui-kb 知识库总索引：${RAW_BASE}llms.txt\n` +
      `重点参考组件「${target.name}」(${RAW_BASE}${target.file})、` +
      `移动端交互规范 (${RAW_BASE}interactions/mobile-h5-patterns.md) 与反面教材清单 (${RAW_BASE}guidelines/anti-patterns.md)。\n` +
      `请按此视觉语言与触控标准为我的项目生成业务组件。`
    );
    return;
  }

  if (cmd === 'add') {
    const outDir = path.resolve(process.cwd(), flags.dir);
    fs.mkdirSync(outDir, { recursive: true });

    const html = await loadFile(target.file);
    const outName = flags.snippet ? `${target.id}.snippet.html` : path.basename(target.file);
    const outFile = path.join(outDir, outName);
    fs.writeFileSync(outFile, flags.snippet ? extractSnippet(html) : html, 'utf8');
    console.log(`✓ Added ${path.relative(process.cwd(), outFile)}`);

    if (flags.withTokens) {
      const tokensCss = await loadFile('tokens/tokens.css');
      const tokenOut = path.join(outDir, 'tokens.css');
      fs.writeFileSync(tokenOut, tokensCss, 'utf8');
      console.log(`✓ Added ${path.relative(process.cwd(), tokenOut)}`);
    }

    if (flags.vue) {
      const headlessJs = await loadFile('adapters/headless/interactions.js');
      const composablesTs = await loadFile('adapters/vue3/composables.ts');
      fs.writeFileSync(path.join(outDir, 'interactions.js'), headlessJs, 'utf8');
      fs.writeFileSync(path.join(outDir, 'composables.ts'), composablesTs, 'utf8');
      console.log(`✓ Added Vue 3 + Headless helpers in ${flags.dir}`);
      if (target.adapters?.vue3) {
        const vueSfc = await loadFile(target.adapters.vue3);
        const sfcOut = path.join(outDir, path.basename(target.adapters.vue3));
        fs.writeFileSync(sfcOut, vueSfc, 'utf8');
        console.log(`✓ Added ${path.relative(process.cwd(), sfcOut)}`);
      }
    }
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
