#!/usr/bin/env node
/**
 * ai-ui-kb Automated Quality Audit (Zero Dependencies · Node 18+)
 * Scales smoothly to 150+ demos by chunking Headless Chrome visual audits.
 * Checks:
 *   1. JSON validity (registry.json, package.json, tokens/design-tokens.json)
 *   2. JS / MJS syntax (bin/ai-ui-kb.mjs, adapters/**, scripts/**)
 *   3. Every inline <script> inside all HTML files (index.html + components + templates)
 *   4. Every raw GitHub file link in llms.txt & every file entry in registry.json exists
 *   5. Real headless Chrome multi-viewport pixel audit:
 *      - index.html (#overview, #tokens, #anti-patterns, #standards) at 1280/1024/375px
 *      - Every component & template at 320px (Light) and 373px (Dark + luminance check)
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { buildTokenReport } from './build-tokens.mjs';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.name.endsWith('.html')) out.push(path.relative(ROOT, full).replace(/\\/g, '/'));
  }
  return out;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

// 1. Validate JSON files, locales.json, i18n dictionary key parity, and all demo locale packs
for (const jf of ['registry.json', 'package.json', 'tokens/design-tokens.json', 'tokens/design-tokens.resolver.json', 'tokens/themes/light.tokens.json', 'tokens/themes/dark.tokens.json', 'i18n/locales.json']) {
  JSON.parse(fs.readFileSync(path.join(ROOT, jf), 'utf8'));
}
const localesConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/locales.json'), 'utf8'));
if (!Array.isArray(localesConfig.locales) || !localesConfig.locales.length) {
  throw new Error('i18n/locales.json must contain a non-empty locales array');
}
const defaultLocaleCode = localesConfig.defaultLocale || 'zh';
const nonSourceLocales = localesConfig.locales.filter((l) => !l.isSource);
{
  const flatKeys = (obj, pfx = '') => Object.entries(obj).flatMap(([k, v]) => {
    const p = pfx ? `${pfx}.${k}` : k;
    return v && typeof v === 'object' && !Array.isArray(v) ? flatKeys(v, p) : [p];
  });
  const baseDict = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/${defaultLocaleCode}.json`), 'utf8'));
  const baseKeys = new Set(flatKeys(baseDict));
  const demoPackDir = path.join(ROOT, 'i18n/demos');
  let demoPackCount = 0;

  for (const loc of localesConfig.locales) {
    if (loc.code === defaultLocaleCode) continue;
    const dict = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/${loc.code}.json`), 'utf8'));
    const locKeys = new Set(flatKeys(dict));
    const missingInLoc = [...baseKeys].filter((k) => !locKeys.has(k));
    const extraInLoc = [...locKeys].filter((k) => !baseKeys.has(k));
    if (missingInLoc.length || extraInLoc.length) {
      throw new Error(`i18n key mismatch for "${loc.code}" — missing: [${missingInLoc.join(', ')}], extra in ${loc.code}.json: [${extraInLoc.join(', ')}]`);
    }
    if (!loc.isSource) {
      JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/registry.${loc.code}.json`), 'utf8'));
      const demoPacks = fs.readdirSync(demoPackDir).filter((f) => f.endsWith(`.${loc.code}.json`));
      demoPackCount += demoPacks.length;
      for (const pf of demoPacks) {
        const pack = JSON.parse(fs.readFileSync(path.join(demoPackDir, pf), 'utf8'));
        for (const [k, v] of Object.entries(pack)) {
          if (typeof v !== 'string' || (!loc.usesCjk && /[\u4e00-\u9fa5]/.test(v))) {
            throw new Error(`Invalid/CJK ${loc.code} value in i18n/demos/${pf} for key "${k}": "${v}"`);
          }
        }
      }
    }
  }
  console.log(`✓ JSON files, ${localesConfig.locales.length} locales (${localesConfig.locales.map((l) => l.code).join('/')}) key parity & ${demoPackCount} demo packs valid`);
}

// 1b. Validate W3C DTCG 2025.10 (format + resolver), WCAG 2.1 AA (text + non-text) & tokens/tokens.css parity
{
  const report = buildTokenReport(ROOT);
  if (report.errors.length) {
    throw new Error(`W3C DTCG 2025.10 validation failed:\n  - ${report.errors.join('\n  - ')}`);
  }
  const { wcag } = report;
  if (wcag.failures.length) {
    throw new Error(`WCAG 2.1 AA contrast gate failed:\n  - ${wcag.failures.map((f) => `[${f.criterion}] ${f.name}: ${f.ratio}:1 (< ${f.min}:1)`).join('\n  - ')}`);
  }
  const actualCss = fs.readFileSync(path.join(ROOT, 'tokens/tokens.css'), 'utf8');
  if (actualCss !== report.css) {
    throw new Error('tokens/tokens.css is out of sync with the token sources (run `npm run tokens`)');
  }
  console.log(`✓ W3C DTCG 2025.10 + Resolver valid (${report.tokenCount} tokens), WCAG AA ${wcag.passed}/${wcag.total} (text + non-text) & tokens/tokens.css parity OK`);
}

// 1c. Workbench static a11y + #tokens showcase fidelity (page must render real tokens, never hand-written copies)
{
  const indexSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT, 'tokens/tokens.css'), 'utf8');
  const problems = [];
  if (!/:focus-visible/.test(indexSrc)) problems.push('index.html: missing :focus-visible keyboard focus styles (WCAG 2.4.7)');
  const outlineNone = indexSrc.match(/outline:\s*(none|0)\s*;/g) || [];
  if (outlineNone.length) problems.push(`index.html: ${outlineNone.length} "outline: none" declaration(s) remove the focus indicator (WCAG 2.4.7)`);
  const defined = new Set([...(indexSrc + tokensCss).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...indexSrc.matchAll(/var\((--(?:wb|kb)-[a-z0-9-]+)\s*[,)]/g)].map((m) => m[1]));
  const undefinedVars = [...used].filter((v) => !defined.has(v));
  if (undefinedVars.length) problems.push(`index.html: undefined CSS variables used: ${undefinedVars.join(', ')}`);
  const cssVars = new Set([...tokensCss.matchAll(/(--kb-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const loc of localesConfig.locales) {
    const tk = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/${loc.code}.json`), 'utf8')).tokens || {};
    const need = (cond, msg) => { if (!cond) problems.push(`i18n/${loc.code}.json tokens.${msg}`); };
    for (const [name, v, style] of tk.elevations || []) need(cssVars.has(v) && String(style).includes(`var(${v})`), `elevations "${name}" must render box-shadow:var(${v})`);
    for (const [name, ease, durVar] of tk.motions || []) need(cssVars.has(ease) && cssVars.has(durVar) && /^--kb-duration-/.test(durVar), `motions "${name}" must reference real easing + --kb-duration-* tokens`);
    for (const row of tk.typeScale || []) need(row.length === 4 && cssVars.has(row[0]) && String(row[3]).includes(`var(${row[0]})`), `typeScale "${row[0]}" must be [var,label,sample,style] using var(${row[0]})`);
    for (const key of ['spacing', 'breakpoints', 'durations', 'zLayers']) {
      for (const row of tk[key] || []) need(row.length === 2 && cssVars.has(row[0]), `${key} "${row[0]}" must be [var, label] with values read live from tokens.css`);
    }
    for (const [name, v, val] of tk.semanticChart || []) need(cssVars.has(v) && val === `var(${v})`, `semanticChart "${name}" must use var(${v})`);
  }
  if (problems.length) throw new Error(`Workbench a11y / token fidelity check failed:\n  - ${problems.join('\n  - ')}`);
  console.log('✓ Workbench :focus-visible, zero undefined CSS vars & #tokens showcase renders real tokens');
}

// 2. Validate standalone JS/MJS files
for (const jsf of [
  'i18n/i18n.js',
  'i18n/demo-i18n.js',
  'bin/ai-ui-kb.mjs',
  'adapters/headless/interactions.js',
  'adapters/headless/auth-flow-engine.js',
  'adapters/tailwind/tailwind.preset.js',
  'scripts/audit.mjs',
  'scripts/build-tokens.mjs',
  'scripts/sync-catalog.mjs',
  'scripts/test-auth-flow.mjs',
]) {
  if (fs.existsSync(path.join(ROOT, jsf))) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, jsf)], { stdio: 'pipe' });
  }
}
console.log('✓ JS / MJS syntax valid');

// 3. Validate all HTML inline <script> blocks
const compHtml = [...walkHtml(path.join(ROOT, 'components')), ...walkHtml(path.join(ROOT, 'templates'))].sort();
const allHtml = ['index.html', ...compHtml];
const tmpScript = path.join(os.tmpdir(), `ai-ui-kb-check-${process.pid}.js`);
for (const rel of allHtml) {
  const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const scripts = [...content.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  for (let i = 0; i < scripts.length; i++) {
    fs.writeFileSync(tmpScript, scripts[i][1], 'utf8');
    try {
      execFileSync(process.execPath, ['--check', tmpScript], { stdio: 'pipe' });
    } catch (err) {
      fs.unlinkSync(tmpScript);
      throw new Error(`Inline JS syntax error in ${rel} script #${i}: ${err.stderr?.toString() || err.message}`);
    }
  }
}
if (fs.existsSync(tmpScript)) fs.unlinkSync(tmpScript);
console.log(`✓ All ${allHtml.length} HTML files inline scripts valid`);

// 4. Verify llms.txt and registry.json file paths
const llms = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
const llmsPaths = [...llms.matchAll(/https:\/\/raw\.githubusercontent\.com\/zlz3907\/ai-ui-kb\/main\/([^\s)]+)/g)].map((m) => m[1]);
const missingLlms = llmsPaths.filter((p) => !fs.existsSync(path.join(ROOT, p)));
if (missingLlms.length) {
  throw new Error(`Missing files referenced in llms.txt: ${missingLlms.join(', ')}`);
}

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
const regItems = [];
const compLayer = registry.architecture.find((x) => x.id === 'components');
for (const cat of compLayer.categories || []) {
  for (const it of cat.items || []) regItems.push(it);
}
const tplLayer = registry.architecture.find((x) => x.id === 'templates');
for (const it of tplLayer.items || []) regItems.push(it);
const regFiles = regItems.map((it) => it.file);
const missingReg = regFiles.filter((p) => !fs.existsSync(path.join(ROOT, p)));
if (missingReg.length) {
  throw new Error(`Missing files referenced in registry.json: ${missingReg.join(', ')}`);
}

// Validate updatedAt timestamps and latest-batch isNew parity
if (!registry.latestUpdatedAt || !Number.isFinite(Date.parse(registry.latestUpdatedAt))) {
  throw new Error(`Invalid or missing registry.latestUpdatedAt: ${registry.latestUpdatedAt}`);
}
const latestUpdatedMs = Date.parse(registry.latestUpdatedAt);
const latestBatchIds = [];
for (const item of regItems) {
  if (!item.updatedAt || !Number.isFinite(Date.parse(item.updatedAt))) {
    throw new Error(`Invalid or missing updatedAt on ${item.id} (${item.file})`);
  }
  const matchesLatest = Date.parse(item.updatedAt) === latestUpdatedMs;
  if (matchesLatest !== Boolean(item.isNew)) {
    throw new Error(`isNew mismatch on ${item.id}: updatedAt=${item.updatedAt}, latestUpdatedAt=${registry.latestUpdatedAt}, isNew=${item.isNew}`);
  }
  if (item.isNew) latestBatchIds.push(item.id);
}
if (!latestBatchIds.length || registry.latestBatchCount !== latestBatchIds.length) {
  throw new Error(`registry.latestBatchCount mismatch: expected ${latestBatchIds.length}, got ${registry.latestBatchCount}`);
}

// CLI snippets need the demo's controls even when they live outside main.stage.
const snippetDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-ui-kb-snippets-'));
function snippetMarkup(html) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, '');
}
function markupIds(markup) {
  return new Set(Array.from(markup.matchAll(/\sid=["']([^"']+)["']/g), (match) => match[1]));
}
try {
  execFileSync(process.execPath, [
    path.join(ROOT, 'bin/ai-ui-kb.mjs'), 'add', ...regItems.map((item) => item.id),
    '--snippet', '--dir', snippetDir,
  ]);
  for (const item of regItems) {
    const source = fs.readFileSync(path.join(ROOT, item.file), 'utf8');
    const snippet = fs.readFileSync(path.join(snippetDir, `${item.id}.snippet.html`), 'utf8');
    const markup = snippetMarkup(snippet);
    if (!/<[a-z]/i.test(markup)) throw new Error(`Empty CLI snippet: ${item.id}`);
    const ids = markupIds(markup);
    const body = source.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)[1];
    for (const id of markupIds(snippetMarkup(body))) {
      if (!ids.has(id)) throw new Error(`CLI snippet ${item.id} lost #${id}`);
    }
  }
} finally {
  fs.rmSync(snippetDir, { recursive: true, force: true });
}

// Validate 5-dimension taxonomy coverage across every single item
const tax = registry.taxonomy || {};
const validSet = (k) => new Set((tax[k] || []).map((x) => x.id));
const validInd = validSet('industries');
const validAud = validSet('audiences');
const validPlat = validSet('platforms');
const validDens = validSet('density');
const validAes = validSet('aesthetics');
for (const it of regItems) {
  if (!Array.isArray(it.industries) || !it.industries.length || it.industries.some((v) => !validInd.has(v))) {
    throw new Error(`Invalid industries tag on ${it.id}: ${JSON.stringify(it.industries)}`);
  }
  if (!Array.isArray(it.audiences) || !it.audiences.length || it.audiences.some((v) => !validAud.has(v))) {
    throw new Error(`Invalid audiences tag on ${it.id}: ${JSON.stringify(it.audiences)}`);
  }
  if (!Array.isArray(it.platforms) || !it.platforms.length || it.platforms.some((v) => !validPlat.has(v))) {
    throw new Error(`Invalid platforms tag on ${it.id}: ${JSON.stringify(it.platforms)}`);
  }
  if (!validDens.has(it.density)) {
    throw new Error(`Invalid density tag on ${it.id}: ${it.density}`);
  }
  if (!validAes.has(it.aesthetic)) {
    throw new Error(`Invalid aesthetic tag on ${it.id}: ${it.aesthetic}`);
  }
}
for (const loc of nonSourceLocales) {
  const regDict = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/registry.${loc.code}.json`), 'utf8'));
  for (const it of regItems) {
    const entry = regDict[it.id];
    if (!entry) throw new Error(`Missing ${it.id} in i18n/registry.${loc.code}.json`);
    for (const arrField of ['scenarios', 'reusableParts', 'interactions']) {
      const arr = entry[arrField];
      if (!Array.isArray(arr) || !arr.length) {
        throw new Error(`Missing or empty ${arrField} on ${it.id} in i18n/registry.${loc.code}.json`);
      }
      for (const s of arr) {
        if (typeof s !== 'string' || !s.trim() || (!loc.usesCjk && /[\u4e00-\u9fa5]/.test(s))) {
          throw new Error(`Invalid/CJK value in ${arrField} on ${it.id} (${loc.code}): "${s}"`);
        }
      }
    }
    for (const strField of ['bestFor', 'avoidWhen']) {
      const val = entry[strField];
      if (typeof val !== 'string' || !val.trim() || (!loc.usesCjk && /[\u4e00-\u9fa5]/.test(val))) {
        throw new Error(`Invalid/CJK value in ${strField} on ${it.id} (${loc.code}): "${val}"`);
      }
    }
  }
}
// Verify every demo HTML CSS var(--kb-*) and registry/AI_UI_KB_META tokens[] exist in tokens/tokens.css
// and zero demos reference deprecated compat aliases.
const tokensCssSrc = fs.readFileSync(path.join(ROOT, 'tokens/tokens.css'), 'utf8');
const auditCssDefinedVars = new Set(
  [...tokensCssSrc.matchAll(/(--kb-[a-z0-9-]+)\s*:/g)].map((m) => m[1])
);
const auditCssDeprecatedVars = new Set(
  [...tokensCssSrc.matchAll(/(--kb-[a-z0-9-]+)\s*:[^;]+;\s*\/\*\s*deprecated:/g)].map((m) => m[1])
);
const ghostTokenErrors = [];
const deprecatedTokenErrors = [];
for (const it of regItems) {
  for (const tk of it.tokens || []) {
    if (!auditCssDefinedVars.has(tk)) ghostTokenErrors.push(`${it.file}: undefined registry token "${tk}"`);
    if (auditCssDeprecatedVars.has(tk)) deprecatedTokenErrors.push(`${it.file}: deprecated registry token "${tk}"`);
  }
  const htmlSrc = fs.readFileSync(path.join(ROOT, it.file), 'utf8');
  const styleBlock = htmlSrc.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] || '';
  for (const m of styleBlock.matchAll(/var\(\s*(--kb-[a-z0-9-]+)/g)) {
    if (!auditCssDefinedVars.has(m[1])) ghostTokenErrors.push(`${it.file}: undefined CSS var(${m[1]})`);
    if (auditCssDeprecatedVars.has(m[1])) deprecatedTokenErrors.push(`${it.file}: deprecated CSS var(${m[1]})`);
  }
  const metaMatch = htmlSrc.match(/<!--\s*AI_UI_KB_META\s*([\s\S]*?)-->/);
  if (!metaMatch) {
    ghostTokenErrors.push(`${it.file}: missing AI_UI_KB_META JSON block`);
  } else {
    const metaObj = JSON.parse(metaMatch[1].trim());
    for (const reqKey of ['id', 'num', 'name', 'en']) {
      if (typeof metaObj[reqKey] !== 'string' || !metaObj[reqKey].trim()) {
        ghostTokenErrors.push(`${it.file}: AI_UI_KB_META missing required "${reqKey}"`);
      }
    }
    const metaTokens = metaObj.tokens || [];
    for (const tk of metaTokens) {
      if (!auditCssDefinedVars.has(tk)) ghostTokenErrors.push(`${it.file}: undefined AI_UI_KB_META token "${tk}"`);
      if (auditCssDeprecatedVars.has(tk)) deprecatedTokenErrors.push(`${it.file}: deprecated AI_UI_KB_META token "${tk}"`);
    }
  }
}
if (ghostTokenErrors.length) {
  throw new Error(`Ghost --kb-* token references detected:\n  - ${ghostTokenErrors.slice(0, 20).join('\n  - ')}`);
}
if (deprecatedTokenErrors.length) {
  throw new Error(`Deprecated --kb-* compat alias references detected (${deprecatedTokenErrors.length}):\n  - ${deprecatedTokenErrors.slice(0, 20).join('\n  - ')}`);
}
console.log(`✓ Zero deprecated --kb-* compat aliases across ${regItems.length} demos (${auditCssDeprecatedVars.size} deprecated tokens blocked)`);

// Permanent boutique craft gates (anti-AI-slop, zero cliché brands, zero chrome emojis, zero personal names)
const CLICHE_BRAND_RE = /\b(?:Lumina|Nexus|Acme)\b|星曜|北辰|青川/i;
const CHROME_EMOJI_RE = /[🖥🤖🔒🔔🖼🌐📄📐📎🎙🎉🖨⏳]/u;
const PERSONAL_NAME_RE = /钟理智|钟立志|Lizhi|zlz@/i;
const GENERIC_COPY_RE = /\b(?:Lorem ipsum|John Doe|Jane Doe|foo@bar|example\.com)\b/i;
const craftErrors = [];
for (const it of regItems) {
  const src = fs.readFileSync(path.join(ROOT, it.file), 'utf8');
  if (CLICHE_BRAND_RE.test(src)) craftErrors.push(`${it.file}: cliché placeholder brand detected`);
  const bodySlice = src.slice(Math.max(0, src.indexOf('<body')));
  // CT-7 is an intentional emoji reaction picker where 🎉 ("celebrate") is content, not UI chrome
  if (it.id !== 'ct-07-reaction-vote-counter-pills' && CHROME_EMOJI_RE.test(bodySlice)) {
    craftErrors.push(`${it.file}: native OS emoji used as UI chrome`);
  }
  if (PERSONAL_NAME_RE.test(src)) craftErrors.push(`${it.file}: personal name/email detected`);
  if (GENERIC_COPY_RE.test(src)) craftErrors.push(`${it.file}: generic placeholder copy detected`);
  const itemStyle = src.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] || '';
  if (/outline\s*:\s*(?:none|0)\b/i.test(itemStyle)) {
    craftErrors.push(`${it.file}: outline: none/0 forbidden (WCAG 2.4.7)`);
  }
  if (!/:focus-visible\b/i.test(itemStyle)) {
    craftErrors.push(`${it.file}: missing :focus-visible style (WCAG 2.4.7)`);
  }
  if (!/prefers-reduced-motion/.test(src)) {
    craftErrors.push(`${it.file}: missing prefers-reduced-motion`);
  }
  if (!/aria-|role=/.test(src)) {
    craftErrors.push(`${it.file}: missing ARIA role/attributes`);
  }
  const expectedI18nSrc = it.file.startsWith('templates/') ? '../i18n/demo-i18n.js' : '../../i18n/demo-i18n.js';
  if (!src.includes(expectedI18nSrc)) {
    craftErrors.push(`${it.file}: missing <script src="${expectedI18nSrc}"></script>`);
  }
  if (it.themeSupport !== 'dark-only') {
    if (!/ai-ui-kb-theme/.test(src)) {
      craftErrors.push(`${it.file}: dual-theme demo missing ai-ui-kb-theme bootstrap hook`);
    }
    if (/type=["'](?:checkbox|radio|date|time|datetime-local|month|week|range|number|color)["']|<select\b/i.test(src) && !/color-scheme\s*:\s*dark/i.test(itemStyle)) {
      craftErrors.push(`${it.file}: dual-theme native form control demo missing color-scheme: dark`);
    }
    const nonDarkStyle = itemStyle.replace(/html\[data-theme=["']dark["']\][^{]*\{[^}]*\}/gi, '');
    const haystack = nonDarkStyle + '\n' + src.slice(Math.max(0, src.indexOf('</style>')));
    for (const dm of itemStyle.matchAll(/html\[data-theme=["']dark["']\]([^{]+)\{/gi)) {
      for (const cm of dm[1].matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
        const cls = cm[1];
        if (!new RegExp(`(?<![a-zA-Z0-9_-])${cls}(?![a-zA-Z0-9_-])`).test(haystack)) {
          craftErrors.push(`${it.file}: dead dark-mode selector ".${cls}"`);
        }
      }
    }
  }
}
for (const loc of localesConfig.locales) {
  const mainJson = fs.readFileSync(path.join(ROOT, `i18n/${loc.code}.json`), 'utf8');
  if (PERSONAL_NAME_RE.test(mainJson)) craftErrors.push(`i18n/${loc.code}.json: personal name/email detected`);
}
if (craftErrors.length) {
  throw new Error(`Boutique craft & WCAG 2.4.7 gate failures:\n  - ${craftErrors.slice(0, 20).join('\n  - ')}`);
}
console.log(`✓ Boutique craft & WCAG 2.4.7 gates passed (all ${regItems.length} demos: 0 cliché brands, 0 chrome emojis, 0 personal names, 0 generic copy, 0 outline:none, 0 dead dark selectors, 100% :focus-visible, reduced-motion, ARIA, AI_UI_KB_META, demo-i18n & dual-theme hooks)`);

// Directory README sync gate: ensure every category README and templates/README.md lists all .html demos accurately
{
  const readmeErrors = [];
  const compCats = registry.architecture.find((x) => x.id === 'components')?.categories || [];
  const tplLayer = registry.architecture.find((x) => x.id === 'templates');
  const groups = [
    ...compCats.filter((c) => c.status === 'ready').map((c) => ({ label: c.id, guidePath: c.guidePath || `components/${c.id}/README.md`, items: c.items || [] })),
    { label: 'templates', guidePath: 'templates/README.md', items: tplLayer?.items || [] },
  ];
  for (const g of groups) {
    const abs = path.join(ROOT, g.guidePath);
    if (!fs.existsSync(abs)) {
      readmeErrors.push(`${g.guidePath}: missing README.md`);
      continue;
    }
    const md = fs.readFileSync(abs, 'utf8');
    const htmlRefs = [...new Set([...md.matchAll(/`([a-z0-9._-]+\.html)`/gi)].map((m) => m[1]))];
    const expected = g.items.map((it) => path.basename(it.file));
    for (const f of expected) {
      if (!htmlRefs.includes(f)) readmeErrors.push(`${g.guidePath}: missing entry \`${f}\``);
    }
    if (htmlRefs.length !== expected.length) {
      readmeErrors.push(`${g.guidePath}: HTML entry count mismatch (${htmlRefs.length} listed vs ${expected.length} actual)`);
    }
  }
  if (readmeErrors.length) {
    throw new Error(`Directory README sync gate failed (run \`npm run sync\`):\n  - ${readmeErrors.slice(0, 20).join('\n  - ')}`);
  }
  console.log(`✓ Directory README sync gate passed (${groups.length} READMEs match all ${regItems.length} demos)`);
}

// 4b. Permanent Thumbnail Completeness & Zero-Orphan Gate
{
  const expectedDark = new Set(regItems.map((it) => `${it.id}.webp`));
  const expectedLight = new Set(
    regItems.filter((it) => it.themeSupport !== 'dark-only' && it.stageTone !== 'dark').map((it) => `${it.id}.webp`)
  );
  const darkDir = path.join(ROOT, 'thumbs', 'dark');
  const lightDir = path.join(ROOT, 'thumbs', 'light');
  const actualDark = new Set(fs.readdirSync(darkDir).filter((f) => f.endsWith('.webp')));
  const actualLight = new Set(fs.readdirSync(lightDir).filter((f) => f.endsWith('.webp')));
  const thumbErrors = [];
  for (const f of expectedDark) {
    const full = path.join(darkDir, f);
    if (!actualDark.has(f)) thumbErrors.push(`missing dark thumb: ${f}`);
    else if (fs.statSync(full).size < 500) thumbErrors.push(`corrupt/tiny dark thumb: ${f}`);
  }
  for (const f of expectedLight) {
    const full = path.join(lightDir, f);
    if (!actualLight.has(f)) thumbErrors.push(`missing light thumb: ${f}`);
    else if (fs.statSync(full).size < 500) thumbErrors.push(`corrupt/tiny light thumb: ${f}`);
  }
  for (const f of actualDark) {
    if (!expectedDark.has(f)) thumbErrors.push(`orphan dark thumb: ${f}`);
  }
  for (const f of actualLight) {
    if (!expectedLight.has(f)) thumbErrors.push(`orphan light thumb: ${f}`);
  }
  if (thumbErrors.length) {
    throw new Error(`Thumbnail completeness gate failed:\n  - ${thumbErrors.slice(0, 20).join('\n  - ')}`);
  }
  console.log(`✓ Thumbnail completeness gate passed (${expectedDark.size} dark + ${expectedLight.size} light WebP, 0 missing, 0 orphans)`);
}

// 4c. Permanent Top-Level Docs Count Sync Gate
{
  const expectedCount = String(regItems.length);
  const docFiles = ['package.json', 'README.md', 'README.en.md', 'skills/ai-ui-kb/SKILL.md'];
  const docErrors = [];
  for (const rel of docFiles) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (!text.includes(expectedCount)) {
      docErrors.push(`${rel}: missing expected total demo count "${expectedCount}"`);
    }
    for (const m of text.matchAll(/(?:Explore|across) all (\d+) (?:live )?demos/gi)) {
      if (m[1] !== expectedCount) {
        docErrors.push(`${rel}: stale count phrase "${m[0]}" (expected ${expectedCount})`);
      }
    }
  }
  if (docErrors.length) {
    throw new Error(`Top-level docs count sync gate failed:\n  - ${docErrors.join('\n  - ')}`);
  }
  console.log(`✓ Top-level docs count sync gate passed (package.json, README.md, README.en.md, SKILL.md match ${regItems.length} demos)`);
}

console.log(`✓ llms.txt (${llmsPaths.length} links), registry.json (${regFiles.length} demos) & 5-dim taxonomy + ${nonSourceLocales.length} locale metadata pack(s) verified`);

// 5. Real Headless Chrome Multi-Viewport Visual Overflow, Wrap & Dark-Mode Audit
const chrome = findChrome();
if (!chrome) {
  if (process.env.CI) {
    throw new Error('Chrome/Chromium not found in CI environment');
  }
  console.log('! Headless Chrome not found locally — skipped visual pixel audit');
  process.exit(0);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};

function buildHarness(batchComps, checkIndex) {
  const nonSrcList = nonSourceLocales.map((l) => ({ code: l.code, usesCjk: Boolean(l.usesCjk) }));
  return `<!DOCTYPE html><html><body style="margin:0;padding:0">
<div id="out">RUNNING</div>
<script>
const comps = ${JSON.stringify(batchComps)};
const checkIndex = ${JSON.stringify(checkIndex)};
const nonSourceLocales = ${JSON.stringify(nonSrcList)};
const expectedLatestIds = ${JSON.stringify(latestBatchIds)};
(async () => {
  const report = [];
  const checkFlagSwatches = (d, issues, prefix = '') => {
    for (const card of d.querySelectorAll('.flag-swatch-card')) {
      const icon = card.querySelector('.flag-swatch-icon');
      const meta = card.querySelector('.flag-swatch-meta');
      if (!icon || !meta) {
        issues.push({ type: prefix + 'flag-swatch-missing-parts' });
        continue;
      }
      const cardRect = card.getBoundingClientRect();
      const iconRect = icon.getBoundingClientRect();
      const metaRect = meta.getBoundingClientRect();
      if (iconRect.right > metaRect.left + 1) {
        issues.push({ type: prefix + 'flag-swatch-not-horizontal', iconRight: Math.round(iconRect.right), metaLeft: Math.round(metaRect.left) });
      }
      const iconCy = iconRect.top + iconRect.height / 2;
      const metaCy = metaRect.top + metaRect.height / 2;
      if (Math.abs(iconCy - metaCy) > 3) {
        issues.push({ type: prefix + 'flag-swatch-vertical-misaligned', iconCy: Math.round(iconCy), metaCy: Math.round(metaCy) });
      }
      if (metaRect.right > cardRect.right + 1) {
        issues.push({ type: prefix + 'flag-swatch-overflow', metaRight: Math.round(metaRect.right), cardRight: Math.round(cardRect.right) });
      }
    }
  };
  const checkDocHeadLinks = (d, issues, prefix = '') => {
    const vh = d.querySelector('.view-head--doc');
    if (!vh) return;
    const sub = vh.querySelector('.view-sub');
    const links = vh.querySelector('.doc-head-links');
    if (!sub || !links) {
      issues.push({ type: prefix + 'doc-head-links-missing' });
      return;
    }
    const vhRect = vh.getBoundingClientRect();
    const subRect = sub.getBoundingClientRect();
    const linksRect = links.getBoundingClientRect();
    if (linksRect.top < subRect.bottom - 1) {
      issues.push({ type: prefix + 'doc-head-links-not-below-sub', linksTop: Math.round(linksRect.top), subBottom: Math.round(subRect.bottom) });
    }
    if (linksRect.right > vhRect.right + 1) {
      issues.push({ type: prefix + 'doc-head-links-overflow', linksRight: Math.round(linksRect.right), vhRight: Math.round(vhRect.right) });
    }
  };

  if (checkIndex) {
    for (const [w, hash] of [[1280, '#home'], [375, '#home'], [1280, '#overview'], [1024, '#overview'], [375, '#overview'], [1280, '#quickstart'], [375, '#quickstart'], [1280, '#tokens'], [375, '#tokens'], [1280, '#dtcg-wcag'], [375, '#dtcg-wcag'], [1280, '#anti-patterns'], [1280, '#standards'], [375, '#standards'], [1280, '#brand'], [375, '#brand']]) {
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:' + w + 'px;height:900px;border:0;display:block;';
      ifr.src = '/index.html' + hash;
      document.body.appendChild(ifr);
      await new Promise(res => { ifr.onload = () => setTimeout(res, 180); });
      const d = ifr.contentDocument;
      const win = ifr.contentWindow;
      const issues = [];
      if (d.documentElement.scrollWidth > w + 1) issues.push({ type: 'index-overflow-x', sw: d.documentElement.scrollWidth, w });
      for (const el of d.querySelectorAll('.seg-btn, .btn, .qs-tone-btn, .qs-tab-btn, .qs-comp-pill')) {
        const cs = win.getComputedStyle(el);
        if (cs.display === 'none') continue;
        const r = el.getBoundingClientRect();
        if (r.height > 44) issues.push({ type: 'index-btn-wrapped', sel: el.className, h: Math.round(r.height) });
      }
      if (hash === '#home') {
        const sc = d.querySelectorAll('.home-show-card').length;
        const pc = d.querySelectorAll('.home-pillar-card').length;
        const aiBtns = d.querySelectorAll('.home-show-card .home-show-ai-btn').length;
        if (sc !== 5 || pc !== 4 || !d.getElementById('homeHeroCliCopy') || aiBtns !== 5) {
          issues.push({ type: 'home-sections-incomplete', showcase: sc, pillars: pc, aiBtns, hasCli: Boolean(d.getElementById('homeHeroCliCopy')) });
        }
        if (w >= 1024) {
          const sbShell = d.getElementById('sidebarShell');
          if (!sbShell || sbShell.getBoundingClientRect().width < 48) {
            issues.push({ type: 'home-desktop-sidebar-missing' });
          }
          if (d.querySelector('.home-nav')) {
            issues.push({ type: 'home-legacy-top-nav-present' });
          }
          const mrHome = d.querySelector('#miniRail [data-mini-route="home"]');
          if (!mrHome || !mrHome.classList.contains('active')) {
            issues.push({ type: 'home-mini-rail-not-active' });
          }
        }
      }
      if (hash === '#overview') {
        if (d.querySelector('.ia-strip')) issues.push({ type: 'overview-legacy-ia-strip-present' });
        if (d.querySelector('.overview-cats')) issues.push({ type: 'overview-clipped-cat-strip-present' });
        if (d.getElementById('ovCatSelect') || d.getElementById('ovCatResetBtn')) {
          issues.push({ type: 'overview-legacy-native-cat-select-present' });
        }
        const ovAllBtn = d.getElementById('ovAllBtn');
        const ovCatBtn = d.getElementById('ovCatBtn');
        const ovCatMenu = d.getElementById('ovCatMenu');
        if (!ovAllBtn || !ovCatBtn || !ovCatMenu || ovCatMenu.querySelectorAll('.ov-cat-opt').length < 15) {
          issues.push({ type: 'overview-custom-cat-dropdown-missing' });
        } else {
          if (ovAllBtn.textContent.includes('✕')) {
            issues.push({ type: 'overview-all-btn-has-close-x' });
          }
          if (ovAllBtn.getBoundingClientRect().right > ovCatBtn.getBoundingClientRect().left + 2) {
            issues.push({ type: 'overview-all-btn-not-before-cat-dropdown' });
          }
          if (ovCatBtn.getBoundingClientRect().right > w + 1) {
            issues.push({ type: 'overview-cat-btn-clipped', right: Math.round(ovCatBtn.getBoundingClientRect().right), w });
          }
          ovCatBtn.click();
          const openedMenu = d.getElementById('ovCatMenu');
          if (!openedMenu || !openedMenu.classList.contains('open')) {
            issues.push({ type: 'overview-cat-menu-did-not-open' });
          } else {
            const mr = openedMenu.getBoundingClientRect();
            if (mr.left < -0.5 || mr.right > w + 0.5) {
              issues.push({ type: 'overview-cat-menu-overflow', left: Math.round(mr.left), right: Math.round(mr.right), w });
            }
            const tplOpt = openedMenu.querySelector('[data-ocat-opt="templates"]');
            if (tplOpt) tplOpt.click();
            const catBtnAfter = d.getElementById('ovCatBtn');
            if (!catBtnAfter || !catBtnAfter.classList.contains('is-active')) {
              issues.push({ type: 'overview-cat-select-did-not-activate' });
            }
            const allBtnReset = d.getElementById('ovAllBtn');
            if (allBtnReset) allBtnReset.click();
          }
        }
        if (d.getElementById('ovInfoDrawer')) {
          issues.push({ type: 'overview-legacy-inline-info-drawer-present' });
        }
        const sbNavEl = d.getElementById('sidebarNav');
        if (sbNavEl) {
          if ((sbNavEl.textContent || '').includes('✦')) {
            issues.push({ type: 'sidebar-legacy-diamond-bullet-present' });
          }
          const topRoutes = Array.from(sbNavEl.querySelectorAll('#sidebarNav > div:first-child > .nav-list > .nav-item')).map(b => b.dataset.route);
          if (topRoutes.join(',') !== 'home,quickstart,overview') {
            issues.push({ type: 'sidebar-top-nav-order-unexpected', topRoutes });
          }
          for (const rt of ['home', 'quickstart', 'overview', 'tokens', 'dtcg-wcag', 'anti-patterns', 'standards', 'interactions', 'brand', 'adapters', 'ai']) {
            if (!sbNavEl.querySelector('.nav-item[data-route="' + rt + '"] .nav-ico svg')) {
              issues.push({ type: 'sidebar-nav-icon-missing', route: rt });
            }
          }
          if (!sbNavEl.querySelector('.nav-group-num')) {
            issues.push({ type: 'sidebar-deemphasized-group-num-missing' });
          }
        }
        const ovInfoBtnEl = d.getElementById('ovInfoBtn');
        const aboutBackdropEl = d.getElementById('aboutBackdrop');
        if (!ovInfoBtnEl || !aboutBackdropEl) {
          issues.push({ type: 'overview-about-modal-missing' });
        } else if (w >= 1280) {
          ovInfoBtnEl.click();
          if (!aboutBackdropEl.classList.contains('open')) {
            issues.push({ type: 'overview-about-modal-did-not-open' });
          } else {
            const abBody = d.getElementById('aboutBody');
            if (abBody && abBody.querySelector('.btn, button')) {
              issues.push({ type: 'overview-about-modal-should-not-have-buttons' });
            }
            const abDlg = aboutBackdropEl.querySelector('.about-dialog');
            if (abDlg && abDlg.getBoundingClientRect().right > w + 1) {
              issues.push({ type: 'overview-about-modal-overflow' });
            }
            const abClose = d.getElementById('aboutCloseBtn');
            if (abClose) abClose.click();
          }
        }
        if (d.querySelector('.wall-hover-bar') || d.querySelector('.wall-open-badge')) {
          issues.push({ type: 'overview-redundant-hover-chrome-present' });
        }
        if (d.querySelector('button.wall-tag, [data-wall-tax]')) {
          issues.push({ type: 'overview-clickable-wall-tag-present' });
        }
        const wallCells = d.querySelectorAll('.wall-cell');
        if (wallCells.length) {
          const firstVp = wallCells[0].querySelector('.wall-viewport');
          const firstRoute = firstVp ? firstVp.dataset.route : '';
          const firstId = firstRoute.startsWith('card:') ? firstRoute.slice(5) : '';
          const firstBadge = wallCells[0].querySelector('.wall-new-badge');
          if (!firstBadge || firstBadge.textContent.trim() !== 'NEW' || !expectedLatestIds.includes(firstId)) {
            issues.push({ type: 'overview-updated-default-missing', firstRoute, hasBadge: Boolean(firstBadge) });
          }
          if (d.querySelectorAll('.wall-new-badge').length < 1) {
            issues.push({ type: 'overview-new-badge-missing' });
          }
          for (const cell of wallCells) {
            if (cell.querySelectorAll('.wall-tags .wall-tag').length > 1) {
              issues.push({ type: 'overview-too-many-wall-tags' });
              break;
            }
            if (!cell.querySelector('.wall-theme-icon svg')) {
              issues.push({ type: 'overview-theme-icon-missing' });
              break;
            }
            if (cell.querySelector('.wall-actions .wall-preview-btn')) {
              issues.push({ type: 'overview-redundant-preview-btn-present' });
              break;
            }
            if (!cell.querySelector('.wall-actions .wall-add-btn') || !cell.querySelector('.wall-actions .wall-ai-btn')) {
              issues.push({ type: 'overview-card-actions-incomplete' });
              break;
            }
          }
          if (w >= 1280) {
            const introStrip = d.getElementById('ovIntroStrip');
            const introDismiss = d.getElementById('ovIntroDismiss');
            const sortBtn = d.getElementById('ovSortBtn');
            if (!introStrip || !introDismiss) {
              issues.push({ type: 'overview-intro-strip-missing' });
            } else {
              introDismiss.click();
              if (d.getElementById('ovIntroStrip')) {
                issues.push({ type: 'overview-intro-dismiss-failed' });
              }
              try { win.localStorage.removeItem('ai-ui-kb-ov-intro-dismissed'); } catch {}
            }
            if (!sortBtn || !d.getElementById('ovSortMenu')) {
              issues.push({ type: 'overview-sort-btn-missing' });
            } else {
              const initialRoute = (d.querySelector('.wall-cell .wall-viewport') || { dataset: {} }).dataset.route || '';
              const pickSort = (val) => {
                const btn = d.getElementById('ovSortBtn');
                if (btn) btn.click();
                const opt = d.querySelector('[data-osort-opt="' + val + '"]');
                if (opt) opt.click();
              };
              pickSort('featured');
              const featuredFirst = d.querySelector('.wall-cell .wall-viewport');
              if (!featuredFirst || featuredFirst.dataset.route !== 'card:tpl-15-erp-power-grid-workbench') {
                issues.push({ type: 'overview-featured-sort-failed', firstRoute: featuredFirst ? featuredFirst.dataset.route : '' });
              }
              pickSort('code');
              const codeFirst = d.querySelector('.wall-cell .wall-viewport');
              if (!codeFirst || codeFirst.dataset.route !== 'card:01-glassmorphism-immersive') {
                issues.push({ type: 'overview-code-sort-failed', firstRoute: codeFirst ? codeFirst.dataset.route : '' });
              }
              pickSort('updated');
              const backCell = d.querySelector('.wall-cell');
              const backVp = backCell ? backCell.querySelector('.wall-viewport') : null;
              if (!backVp || backVp.dataset.route !== initialRoute || !backCell.querySelector('.wall-new-badge')) {
                issues.push({ type: 'overview-updated-sort-restore-failed', firstRoute: backVp ? backVp.dataset.route : '', initialRoute });
              }
            }
          }
          const loadMoreBtn = d.getElementById('loadMoreBtn');
          if (loadMoreBtn && w >= 1280) {
            const beforeCount = d.querySelectorAll('.wall-cell').length;
            loadMoreBtn.click();
            await new Promise(res => setTimeout(res, 180));
            const afterCount = d.querySelectorAll('.wall-cell').length;
            if (afterCount <= beforeCount) {
              issues.push({ type: 'overview-load-more-failed', beforeCount, afterCount });
            } else {
              for (const img of d.querySelectorAll('img.wall-thumb')) {
                const vp = img.closest('.wall-viewport');
                if (img.complete && img.naturalWidth > 0 && vp && vp.classList.contains('is-loading')) {
                  issues.push({ type: 'overview-appended-stuck-skeleton', src: img.getAttribute('src') || '' });
                  break;
                }
              }
            }
          }
        }
        if (w >= 1280) {
          const ovHead = d.querySelector('.view-head--overview');
          const ovBand = d.querySelector('.overview-band');
          if (ovHead && ovBand) {
            const ovH = ovHead.getBoundingClientRect().height + ovBand.getBoundingClientRect().height;
            if (ovH > 124) issues.push({ type: 'overview-header-too-tall', h: Math.round(ovH) });
          }
          const mr = d.getElementById('miniRail');
          if (mr) {
            for (const rt of ['quickstart', 'tokens', 'adapters']) {
              const btn = mr.querySelector('[data-mini-route="' + rt + '"]');
              if (!btn) {
                issues.push({ type: 'mini-rail-doc-missing', route: rt });
              } else if (!btn.querySelector('svg')) {
                issues.push({ type: 'mini-rail-foot-icon-missing', route: rt });
              }
            }
            if (!mr.querySelector('#miniLangBtn svg') || !mr.querySelector('#miniThemeBtn svg')) {
              issues.push({ type: 'mini-rail-controls-missing' });
            } else {
              const mlb = mr.querySelector('#miniLangBtn');
              const mlm = d.getElementById('miniLangMenu');
              mlb.click();
              mr.dispatchEvent(new win.MouseEvent('mouseleave', { bubbles: false }));
              if (!mlm || !mlm.classList.contains('open')) {
                issues.push({ type: 'mini-lang-menu-closed-on-rail-mouseleave' });
              }
              d.body.click();
            }
          }
          if (d.querySelector('.view-head--overview #ovLangBtn, .view-head--overview #ovThemeBtn')) {
            issues.push({ type: 'overview-top-right-controls-should-be-removed' });
          }
          const railBtn = d.getElementById('railEdgeBtn');
          const sbEl = d.getElementById('sidebar');
          if (railBtn && sbEl && sbEl.classList.contains('is-collapsed')) {
            sbEl.style.transition = 'none';
            railBtn.click();
            void sbEl.offsetWidth;
            const sbRect = sbEl.getBoundingClientRect();
            for (const el of sbEl.querySelectorAll('.sb-head .brand, .sb-head .lang-btn, .sb-head #themeBtn')) {
              const r = el.getBoundingClientRect();
              if (r.right > sbRect.right + 0.5 || r.left < -0.5) {
                issues.push({ type: 'sb-head-clipped', cls: el.id || el.className, right: Math.round(r.right), sbRight: Math.round(sbRect.right) });
              }
            }
            railBtn.click();
            void sbEl.offsetWidth;
            sbEl.style.transition = '';
          }
        }

        if (w >= 1024) {
          const cardTrigger = d.querySelector('[data-route^="card:"]');
          if (cardTrigger) {
            cardTrigger.click();
            await new Promise(res => setTimeout(res, 120));
            const sb = d.getElementById('sidebar');
            const mr = d.getElementById('miniRail');
            if (sb && mr && sb.classList.contains('is-collapsed')) {
              const sbRect = sb.getBoundingClientRect();
              const mrRect = mr.getBoundingClientRect();
              if (sb.scrollLeft > 0 || mrRect.left < -0.5) {
                issues.push({ type: 'mini-rail-clipped-offscreen', sbScrollLeft: sb.scrollLeft, mrLeft: Math.round(mrRect.left) });
              }
              for (const btn of mr.querySelectorAll('.mini-rail-btn')) {
                const cs = win.getComputedStyle(btn);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                const r = btn.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) continue;
                if (r.left < -0.5 || r.right > sbRect.right + 0.5) {
                  issues.push({ type: 'mini-rail-btn-clipped', label: (btn.textContent || btn.getAttribute('aria-label') || '').trim().slice(0, 24), left: Math.round(r.left), right: Math.round(r.right) });
                }
              }
            }
            const vhEl = d.querySelector('.view-head--card');
            const tbEl = d.querySelector('.toolbar--card');
            if (vhEl && tbEl) {
              const combinedH = vhEl.getBoundingClientRect().height + tbEl.getBoundingClientRect().height;
              if (combinedH > 104) issues.push({ type: 'card-header-too-tall', h: Math.round(combinedH) });
            }
          }
        }
      }
      if (['#quickstart', '#tokens', '#dtcg-wcag', '#anti-patterns', '#standards', '#brand'].includes(hash)) {
        if (d.querySelector('.doc-subnav-back')) {
          issues.push({ type: 'doc-subnav-unexpected-back-button' });
        }
        if (w >= 1024) {
          const sn = d.querySelector('.doc-subnav');
          if (!sn || sn.getBoundingClientRect().top > 2) {
            issues.push({ type: 'doc-subnav-not-pinned-at-top', top: sn ? Math.round(sn.getBoundingClientRect().top) : -1 });
          }
        }
        if (w >= 1200) {
          const mp = d.getElementById('mainPane');
          const snInner = d.querySelector('.doc-subnav-inner');
          const vhInner = d.querySelector('.view-head--doc > div:first-child');
          const docBody = d.querySelector('.doc-body');
          if (mp && snInner && vhInner && docBody) {
            const mpRect = mp.getBoundingClientRect();
            const bodyRect = docBody.getBoundingClientRect();
            const snRect = snInner.getBoundingClientRect();
            const vhRect = vhInner.getBoundingClientRect();
            const leftGap = bodyRect.left - mpRect.left;
            const rightGap = mpRect.right - bodyRect.right;
            if (Math.abs(leftGap - rightGap) > 4) {
              issues.push({ type: 'doc-body-not-centered', leftGap: Math.round(leftGap), rightGap: Math.round(rightGap) });
            }
            if (Math.abs(snRect.left - bodyRect.left) > 2 || Math.abs(vhRect.left - bodyRect.left) > 2) {
              issues.push({ type: 'doc-column-edges-misaligned', snLeft: Math.round(snRect.left), vhLeft: Math.round(vhRect.left), bodyLeft: Math.round(bodyRect.left) });
            }
            const segGroup = snInner.querySelector('.seg-group');
            const segBtns = segGroup ? Array.from(segGroup.querySelectorAll('.seg-btn')) : [];
            if (segGroup && segBtns.length && segGroup.scrollWidth <= segGroup.clientWidth + 1) {
              const sgRect = segGroup.getBoundingClientRect();
              const lastRect = segBtns[segBtns.length - 1].getBoundingClientRect();
              if (sgRect.right - lastRect.right > 18) {
                issues.push({ type: 'doc-subnav-empty-right-stretch', gap: Math.round(sgRect.right - lastRect.right) });
              }
            }
          }
        }
      }
      if (hash === '#tokens') {
        const bars = Array.from(d.querySelectorAll('.swatch-item')).map(item => ({
          row: Math.round(item.getBoundingClientRect().top / 10),
          barTop: Math.round(item.querySelector('.swatch-bar').getBoundingClientRect().top)
        }));
        const byRow = new Map();
        for (const b of bars) { if (!byRow.has(b.row)) byRow.set(b.row, new Set()); byRow.get(b.row).add(b.barTop); }
        for (const [row, set] of byRow) if (set.size > 1) issues.push({ type: 'swatch-misaligned', row });

        for (const card of d.querySelectorAll('.dt-schema-card, .dt-tier-cell, .dt-status-card, .dt-prim-card')) {
          const pr = card.getBoundingClientRect();
          for (const child of card.querySelectorAll('code, .dt-schema-badge, .pill, .dt-prim-head > *')) {
            const cr = child.getBoundingClientRect();
            const textClipped = (child.classList.contains('dt-schema-badge') || child.parentElement.classList.contains('dt-prim-head')) && child.scrollWidth > child.clientWidth + 1;
            if (cr.right > pr.right + 1 || textClipped) {
              issues.push({ type: 'tokens-card-inner-overflow', sel: child.className || child.tagName, text: (child.textContent || '').slice(0, 40) });
            }
          }
        }
        for (const card of d.querySelectorAll('.dt-prim-card')) {
          const tops = new Set(Array.from(card.querySelectorAll('.dt-prim-chip')).map((ch) => Math.round(ch.getBoundingClientRect().top)));
          if (tops.size > 1) issues.push({ type: 'prim-ramp-chips-wrapped', card: (card.querySelector('.dt-prim-head') || card).textContent.slice(0, 30), rows: tops.size });
        }
        const rootCs = win.getComputedStyle(d.documentElement);
        for (const el of d.querySelectorAll('[data-kb-val]')) {
          const expected = rootCs.getPropertyValue(el.dataset.kbVal).trim();
          if (!expected || el.textContent.trim() !== expected) {
            issues.push({ type: 'tokens-value-not-live', v: el.dataset.kbVal, shown: el.textContent.trim(), expected });
          }
        }

        // Workbench Light & Dark WCAG 2.1 AA rendered contrast self-check
        const parseRgba = (str) => {
          const s = String(str || '').trim();
          if (!s.startsWith('rgb')) return null;
          const parts = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')).split(',').map((x) => Number(x.trim()));
          if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
          return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts.length >= 4 ? parts[3] : 1];
        };
        const composite = (fg, bg) => {
          if (!fg || !bg) return fg || bg || [1, 1, 1, 1];
          const a = fg[3];
          return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
        };
        const lum = (rgb) => {
          const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
          return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
        };
        const ratio = (c1, c2) => {
          const l1 = lum(c1), l2 = lum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const prevTheme = d.documentElement.getAttribute('data-theme') || 'light';
        const noTrans = d.createElement('style');
        noTrans.textContent = '*, *::before, *::after { transition: none !important; }';
        d.head.appendChild(noTrans);
        for (const mode of ['light', 'dark']) {
          d.documentElement.setAttribute('data-theme', mode);
          void d.body.offsetHeight;
          const bodyBg = parseRgba(win.getComputedStyle(d.body).backgroundColor);
          const bodyFg = parseRgba(win.getComputedStyle(d.body).color);
          const stripEl = d.querySelector('.dt-tier-strip');
          const stripBg = stripEl ? composite(parseRgba(win.getComputedStyle(stripEl).backgroundColor), bodyBg) : bodyBg;
          const descEl = d.querySelector('.dt-tier-desc');
          const descFg = descEl ? parseRgba(win.getComputedStyle(descEl).color) : null;
          const docPrimaryLink = d.querySelector('.view-head--doc .doc-head-link.is-primary');
          const docPrimaryFg = docPrimaryLink ? parseRgba(win.getComputedStyle(docPrimaryLink).color) : null;
          const docSecondaryLink = d.querySelector('.view-head--doc .doc-head-link:not(.is-primary)');
          const docSecondaryFg = docSecondaryLink ? parseRgba(win.getComputedStyle(docSecondaryLink).color) : null;

          const checks = [];
          if (bodyFg && bodyBg) checks.push(['body-text', ratio(composite(bodyFg, bodyBg), bodyBg)]);
          if (descFg && stripBg) checks.push(['tier-desc-muted', ratio(composite(descFg, stripBg), stripBg)]);
          if (descFg && bodyBg) checks.push(['body-muted', ratio(composite(descFg, bodyBg), bodyBg)]);
          if (docPrimaryFg && bodyBg) checks.push(['doc-head-link-primary', ratio(composite(docPrimaryFg, bodyBg), bodyBg)]);
          if (docSecondaryFg && bodyBg) checks.push(['doc-head-link-secondary', ratio(composite(docSecondaryFg, bodyBg), bodyBg)]);
          for (const cardEl of d.querySelectorAll('.dt-status-card')) {
            const cBg = composite(parseRgba(win.getComputedStyle(cardEl).backgroundColor), bodyBg);
            const badge = cardEl.querySelector('.dt-status-badge');
            if (badge) {
              const bBg = composite(parseRgba(win.getComputedStyle(badge).backgroundColor), cBg);
              const bFg = composite(parseRgba(win.getComputedStyle(badge).color), bBg);
              checks.push(['status-badge:' + (badge.textContent || '').trim(), ratio(bFg, bBg)]);
            }
          }
          for (const [label, r] of checks) {
            if (r < 4.5) issues.push({ type: 'wb-wcag-fail', mode, label, ratio: Math.round(r * 100) / 100 });
          }
        }
        noTrans.remove();
        d.documentElement.setAttribute('data-theme', prevTheme);
      }
      if (hash === '#anti-patterns') {
        const rogueBtns = d.querySelectorAll('.spec-table button');
        if (rogueBtns.length > 0) issues.push({ type: 'unescaped-html-button-in-table', count: rogueBtns.length });
      }
      if (hash === '#standards') {
        checkFlagSwatches(d, issues);
      }
      checkDocHeadLinks(d, issues);
      for (const img of d.querySelectorAll('img.wall-thumb, img.home-show-thumb, img.qs-mood-thumb')) {
        if (img.complete && img.naturalWidth > 0) {
          const vp = img.closest('.wall-viewport, .home-show-vp, .qs-mood-vp');
          if (vp && vp.classList.contains('is-loading')) {
            issues.push({ type: 'stuck-skeleton-on-loaded-img', src: img.getAttribute('src') || '' });
          }
        }
      }
      if (hash.startsWith('#card:')) {
        const stageIfr = d.querySelector('.stage-canvas iframe');
        const overlay = d.querySelector('.kb-skel-stage-overlay');
        if (stageIfr && overlay && stageIfr.contentDocument && stageIfr.contentDocument.readyState === 'complete' && stageIfr.contentWindow && stageIfr.contentWindow.location && stageIfr.contentWindow.location.href !== 'about:blank') {
          issues.push({ type: 'stuck-stage-skeleton' });
        }
      }
      if (hash === '#quickstart' && w >= 1024) {
        const momentCount = d.querySelectorAll('.qs-moment-card').length;
        const previewEl = d.querySelector('.qs-skin-preview');
        const toneCount = d.querySelectorAll('.qs-tone-btn').length;
        const moodImgCount = d.querySelectorAll('.qs-mood-card img').length;
        const addBtn = d.getElementById('qsAddKitCartBtn');
        const preEl = d.getElementById('qsKitPromptPre');
        const biTab = d.querySelector('[data-qs-scenario="bi"]');
        const emBtn = d.querySelector('[data-qs-tone="emerald"]');
        if (momentCount !== 4 || !previewEl || toneCount !== 4 || moodImgCount < 4 || !addBtn || !preEl || !biTab || !emBtn) {
          issues.push({ type: 'quickstart-sections-incomplete', momentCount, hasPreview: Boolean(previewEl), toneCount, moodImgCount, hasAdd: Boolean(addBtn) });
        } else {
          emBtn.click();
          const updatedPreview = d.querySelector('.qs-skin-preview[data-skin-tone="emerald"]');
          if (!updatedPreview) {
            issues.push({ type: 'quickstart-skin-tone-did-not-update' });
          }
          const biTabAfter = d.querySelector('[data-qs-scenario="bi"]');
          const beforeTxt = d.getElementById('qsKitPromptPre')?.textContent || '';
          if (biTabAfter) biTabAfter.click();
          const afterTxt = d.getElementById('qsKitPromptPre')?.textContent || '';
          if (!afterTxt || afterTxt === beforeTxt) {
            issues.push({ type: 'quickstart-scenario-did-not-update' });
          }
        }
      }
      if (d.documentElement.scrollHeight > win.innerHeight + 120) {
        win.scrollTo(0, Math.min(d.documentElement.scrollHeight - win.innerHeight, win.innerHeight + 260));
        void d.body.offsetHeight;
        if (w <= 860) {
          const mb = d.querySelector('.mobile-bar');
          if (!mb || Math.abs(mb.getBoundingClientRect().top) > 1) {
            issues.push({ type: 'mobile-bar-detached-on-scroll', top: mb ? Math.round(mb.getBoundingClientRect().top) : -1, scrollY: Math.round(win.scrollY) });
          }
        } else if (w >= 1024 && ['#quickstart', '#tokens', '#dtcg-wcag', '#anti-patterns', '#standards', '#brand'].includes(hash)) {
          const sn = d.querySelector('.doc-subnav');
          if (!sn || Math.abs(sn.getBoundingClientRect().top) > 1) {
            issues.push({ type: 'doc-subnav-detached-on-scroll', top: sn ? Math.round(sn.getBoundingClientRect().top) : -1, scrollY: Math.round(win.scrollY) });
          }
        } else if (w >= 1024 && (hash === '#home' || hash === '#overview')) {
          const sb = d.getElementById('sidebarShell');
          if (!sb || Math.abs(sb.getBoundingClientRect().top) > 1) {
            issues.push({ type: 'sidebar-detached-on-scroll', top: sb ? Math.round(sb.getBoundingClientRect().top) : -1, scrollY: Math.round(win.scrollY) });
          }
        }
        win.scrollTo(0, 0);
      }
      if (issues.length) report.push({ target: 'index.html' + hash + '@' + w, issues });
      ifr.remove();
    }
    // Multi-locale i18n completeness + zero-CJK-leak + layout regression check
    for (const loc of nonSourceLocales) {
      for (const [w, hash] of [[1280, '#home'], [375, '#home'], [1280, '#overview'], [375, '#overview'], [1280, '#quickstart'], [375, '#quickstart'], [1280, '#tokens'], [375, '#tokens'], [1280, '#dtcg-wcag'], [375, '#dtcg-wcag'], [1280, '#anti-patterns'], [1280, '#standards'], [1280, '#interactions'], [1280, '#brand'], [375, '#brand'], [1280, '#adapters'], [1280, '#ai'], [1280, '#card:tpl-15-erp-power-grid-workbench'], [375, '#card:tpl-15-erp-power-grid-workbench']]) {
        const ifr = document.createElement('iframe');
        ifr.style.cssText = 'width:' + w + 'px;height:900px;border:0;display:block;';
        ifr.src = '/index.html?lang=' + loc.code + hash;
        document.body.appendChild(ifr);
        await new Promise(res => { ifr.onload = () => setTimeout(res, 220); });
        const d = ifr.contentDocument;
        const win = ifr.contentWindow;
        const issues = [];
        if (d.documentElement.scrollWidth > w + 1) issues.push({ type: loc.code + '-index-overflow-x', sw: d.documentElement.scrollWidth, w });
        if (!loc.usesCjk) {
          const chromeText = ((d.getElementById('sidebar')?.innerText || '') + '\\n' + (d.getElementById('mainPane')?.innerText || ''));
          const cjkLeaks = chromeText.match(/[\\u4e00-\\u9fa5]+/g) || [];
          if (cjkLeaks.length) issues.push({ type: loc.code + '-cjk-leak', samples: [...new Set(cjkLeaks)].slice(0, 6) });
        }
        for (const el of d.querySelectorAll('.seg-btn, .btn, .cat-toggle, .lang-btn')) {
          const cs = win.getComputedStyle(el);
          if (cs.display === 'none') continue;
          const r = el.getBoundingClientRect();
          if (r.height > 44) issues.push({ type: loc.code + '-btn-wrapped', sel: el.className, h: Math.round(r.height) });
        }
        for (const cell of d.querySelectorAll('.wall-cell')) {
          const cr = cell.getBoundingClientRect();
          for (const btn of cell.querySelectorAll('.wall-actions .btn')) {
            if (btn.getBoundingClientRect().right > cr.right - 2) {
              issues.push({ type: loc.code + '-wall-btn-cramped', right: Math.round(btn.getBoundingClientRect().right), cellRight: Math.round(cr.right) });
            }
          }
        }
        if (hash === '#standards') {
          checkFlagSwatches(d, issues, loc.code + '-');
        }
        checkDocHeadLinks(d, issues, loc.code + '-');
        if (hash.startsWith('#card:')) {
          const vh = d.querySelector('.view-head--card');
          const vt = vh && vh.querySelector('.view-title');
          if (vh && vh.scrollWidth > vh.clientWidth + 1) {
            issues.push({ type: loc.code + '-card-header-overflow', sw: vh.scrollWidth, cw: vh.clientWidth });
          }
          if (vt && vt.getBoundingClientRect().width < 40) {
            issues.push({ type: loc.code + '-card-title-crushed', w: Math.round(vt.getBoundingClientRect().width) });
          }
        }
        if (loc.code === 'en' && hash.startsWith('#card:')) {
          const specText = d.querySelector('.spec-strip')?.innerText || '';
          if (!/Target Scenarios & Guardrails/i.test(specText) || !specText.includes('Best for:') || !specText.includes('Avoid when:')) {
            issues.push({ type: 'en-missing-guardrails', sample: specText.slice(0, 120) });
          }
        }
        if (issues.length) report.push({ target: 'index.html?lang=' + loc.code + hash + '@' + w, issues });
        ifr.remove();
      }
    }
    // Regression guard: ensure auto-fit iframes for templates without .stage never enter a 100vh ResizeObserver runaway loop
    for (const tplHash of ['#card:tpl-11-notion-knowledge-wiki', '#card:tpl-12-grafana-metrics-explorer', '#card:tpl-14-raycast-ai-command-hub']) {
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:1280px;height:900px;border:0;display:block;';
      ifr.src = '/index.html' + tplHash;
      document.body.appendChild(ifr);
      await new Promise(r => { ifr.onload = r; });
      let inner = null;
      const deadline = Date.now() + 2000;
      while (Date.now() < deadline) {
        inner = ifr.contentDocument && ifr.contentDocument.querySelector('.stage-canvas iframe');
        const idoc = inner && inner.contentDocument;
        if (idoc && idoc.readyState === 'complete' && idoc.body && idoc.body.children.length > 0) break;
        await new Promise(r => setTimeout(r, 40));
      }
      const idocFinal = inner && inner.contentDocument;
      if (idocFinal && idocFinal.fonts && idocFinal.fonts.ready) {
        await Promise.race([idocFinal.fonts.ready, new Promise(r => setTimeout(r, 600))]);
      }
      await new Promise(r => setTimeout(r, 280));
      const h1 = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
      await new Promise(r => setTimeout(r, 320));
      const h2 = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
      let finalH = h2;
      let runaway = Math.abs(h2 - h1) > 4;
      if (runaway) {
        await new Promise(r => setTimeout(r, 320));
        const h3 = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
        runaway = Math.abs(h3 - h2) > 4;
        finalH = h3;
      }
      if (!inner || finalH < 450 || finalH > 2600 || runaway) {
        report.push({ target: 'index.html' + tplHash, issues: [{ type: 'autofit-iframe-runaway-or-collapsed', h1, h2: finalH }] });
      }
      ifr.remove();
    }
  }

  const auditOne = (w, c, dark, lang, usesCjk) => new Promise((resolve) => {
    const ifr = document.createElement('iframe');
    ifr.style.cssText = 'width:' + w + 'px;height:620px;border:0;display:block;';
    ifr.src = '/' + c + '?embed=1&phone=1' + (dark ? '&theme=dark' : '') + (lang ? '&lang=' + lang : '');
    document.body.appendChild(ifr);
    ifr.onload = async () => {
      const d = ifr.contentDocument;
      const win = ifr.contentWindow;
      if (lang && win && win.AiUiDemoI18n && win.AiUiDemoI18n.ready) {
        try {
          await win.AiUiDemoI18n.ready;
        } catch {}
      }
      await new Promise((r) => setTimeout(r, lang ? 40 : 25));
      const issues = [];
      if (d.documentElement.scrollWidth > w + 1) issues.push({ type: 'page-overflow-x', sw: d.documentElement.scrollWidth, w });

      if (dark) {
        const bg = win.getComputedStyle(d.body).backgroundColor || '';
        const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
        if (m) {
          const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
          if (lum > 0.28) issues.push({ type: 'dark-mode-bg-too-bright', bg, lum: +lum.toFixed(2) });
        }
      }

      if (lang && !usesCjk) {
        const leaks = new Set();
        const walker = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
        let tn;
        while ((tn = walker.nextNode())) {
          const p = tn.parentElement;
          if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') continue;
          const v = (tn.nodeValue || '').trim();
          if (/[\\u4e00-\\u9fa5]/.test(v)) leaks.add(v.slice(0, 48));
        }
        d.querySelectorAll('input, textarea').forEach(el => {
          const ph = (el.getAttribute('placeholder') || '').trim();
          if (/[\\u4e00-\\u9fa5]/.test(ph)) leaks.add('PH:' + ph.slice(0, 48));
          const val = (el.value || '').trim();
          if (/[\\u4e00-\\u9fa5]/.test(val)) leaks.add('VAL:' + val.slice(0, 48));
        });
        if (leaks.size) issues.push({ type: 'demo-' + lang + '-cjk-leak', samples: [...leaks].slice(0, 5) });
      }

      for (const el of d.querySelectorAll('button, .st-badge, .status-pill, .pill, .perk-pill, .health-pill, .event-badge, .live-badge, .phase-pill, .tag-pill, .node-tab, .f-chip, .f-pill, .mode-btn, .seg-btn, .dock-btn, .tab-btn, .g-sub')) {
        if (el.matches('.opt-row, .focus-tile, .opt-btn, .tile, .action-row, .lq-btn, .cmd-item, .radio-card, .watch-item, .ring-btn, .mile-row, .chk-row, .card-btn')) continue;
        const cs = win.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const range = d.createRange();
        for (const node of el.childNodes) {
          if (node.nodeType === 3 && node.textContent.trim().length > 0) {
            range.selectNodeContents(node);
            const rects = Array.from(range.getClientRects()).filter(rc => rc.width > 1 && rc.height > 1);
            const visualLines = new Set(rects.map(rc => Math.round(rc.top / 4))).size;
            if (visualLines > 1) {
              issues.push({ type: 'unexpected-wrap', sel: el.className, lines: visualLines, text: node.textContent.trim().slice(0, 24) });
              break;
            }
          }
        }
      }
      if (issues.length) report.push({ target: c + '@' + w + (dark ? ':dark' : '') + (lang ? ':' + lang : ''), issues });
      ifr.remove();
      resolve();
    };
  });

  const jobs = [];
  for (const c of comps) {
    jobs.push([320, c, false, '', true]);
    jobs.push([373, c, true, '', true]);
    for (const loc of nonSourceLocales) {
      jobs.push([373, c, false, loc.code, loc.usesCjk]);
    }
  }
  for (let i = 0; i < jobs.length; i += 8) {
    await Promise.all(jobs.slice(i, i + 8).map(([w, c, dk, lg, cjk]) => auditOne(w, c, dk, lg, cjk)));
  }
  document.getElementById('out').textContent = JSON.stringify(report);
})();
</script></body></html>`;
}

let currentHarness = '';
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/__ci_audit__') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(currentHarness);
    return;
  }
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(ROOT, safePath === '/' ? 'index.html' : safePath);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

try {
  const CHUNK_SIZE = Math.max(8, Math.floor(72 / (2 + nonSourceLocales.length)));
  const allDefects = [];
  const batches = [{ slice: [], checkIndex: true, label: `index.html (${localesConfig.locales.map((l) => l.code).join('/')})` }];
  for (let i = 0; i < compHtml.length; i += CHUNK_SIZE) {
    batches.push({ slice: compHtml.slice(i, i + CHUNK_SIZE), checkIndex: false, label: `demos ${i + 1}..${Math.min(compHtml.length, i + CHUNK_SIZE)}` });
  }

  for (let bi = 0; bi < batches.length; bi++) {
    const b = batches[bi];
    currentHarness = buildHarness(b.slice, b.checkIndex);
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--virtual-time-budget=${b.checkIndex ? 60000 : 40000}`,
      '--dump-dom',
      `http://127.0.0.1:${port}/__ci_audit__`,
    ];
    const { stdout } = await execFileAsync(chrome, args, {
      encoding: 'utf8',
      maxBuffer: 25 * 1024 * 1024,
      timeout: 120000,
    });
    const m = stdout.match(/<div id="out">([\s\S]*?)<\/div>/);
    if (!m || m[1] === 'RUNNING') throw new Error(`Failed to read audit output from Chrome batch ${bi + 1}/${batches.length} (${b.label})`);
    const defects = JSON.parse(m[1]);
    allDefects.push(...defects);
  }

  if (allDefects.length > 0) {
    console.error(`✗ Visual layout defects detected (${allDefects.length} targets):`);
    console.error(JSON.stringify(allDefects, null, 2));
    process.exit(1);
  }
  console.log(`✓ Headless Chrome multi-viewport Light/Dark + ${localesConfig.locales.map((l) => l.code.toUpperCase()).join('/')} audit passed: 0 defects across index.html + ${compHtml.length} demos!`);
} finally {
  server.close();
}
