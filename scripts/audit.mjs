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

// 1. Validate JSON files & i18n dictionary key parity
for (const jf of ['registry.json', 'package.json', 'tokens/design-tokens.json', 'i18n/zh.json', 'i18n/en.json']) {
  JSON.parse(fs.readFileSync(path.join(ROOT, jf), 'utf8'));
}
{
  const zhDict = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/zh.json'), 'utf8'));
  const enDict = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/en.json'), 'utf8'));
  const flatKeys = (obj, pfx = '') => Object.entries(obj).flatMap(([k, v]) => {
    const p = pfx ? `${pfx}.${k}` : k;
    return v && typeof v === 'object' && !Array.isArray(v) ? flatKeys(v, p) : [p];
  });
  const zk = new Set(flatKeys(zhDict));
  const ek = new Set(flatKeys(enDict));
  const missingEn = [...zk].filter((k) => !ek.has(k));
  const missingZh = [...ek].filter((k) => !zk.has(k));
  if (missingEn.length || missingZh.length) {
    throw new Error(`i18n key mismatch — missing in en.json: [${missingEn.join(', ')}], missing in zh.json: [${missingZh.join(', ')}]`);
  }
}
console.log('✓ JSON files & i18n key parity (zh/en) valid');

// 2. Validate standalone JS/MJS files
for (const jsf of [
  'i18n/i18n.js',
  'bin/ai-ui-kb.mjs',
  'adapters/headless/interactions.js',
  'adapters/tailwind/tailwind.preset.js',
  'scripts/audit.mjs',
  'scripts/sync-catalog.mjs',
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
console.log(`✓ llms.txt (${llmsPaths.length} links), registry.json (${regFiles.length} demos) & 5-dim taxonomy verified`);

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
};

function buildHarness(batchComps, checkIndex) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0">
<div id="out">RUNNING</div>
<script>
const comps = ${JSON.stringify(batchComps)};
const checkIndex = ${JSON.stringify(checkIndex)};
(async () => {
  const report = [];

  if (checkIndex) {
    for (const [w, hash] of [[1280, '#overview'], [1024, '#overview'], [375, '#overview'], [1280, '#tokens'], [375, '#tokens'], [1280, '#anti-patterns'], [1280, '#standards']]) {
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:' + w + 'px;height:900px;border:0;display:block;';
      ifr.src = '/index.html' + hash;
      document.body.appendChild(ifr);
      await new Promise(res => { ifr.onload = () => setTimeout(res, 180); });
      const d = ifr.contentDocument;
      const win = ifr.contentWindow;
      const issues = [];
      if (d.documentElement.scrollWidth > w + 1) issues.push({ type: 'index-overflow-x', sw: d.documentElement.scrollWidth, w });
      for (const el of d.querySelectorAll('.seg-btn, .btn')) {
        const cs = win.getComputedStyle(el);
        if (cs.display === 'none') continue;
        const r = el.getBoundingClientRect();
        if (r.height > 44) issues.push({ type: 'index-btn-wrapped', sel: el.className, h: Math.round(r.height) });
      }
      if (hash === '#overview') {
        const cells = Array.from(d.querySelectorAll('.ia-cell')).map(cell => ({
          row: Math.round(cell.getBoundingClientRect().top / 10),
          firstTop: Math.round(cell.firstElementChild.getBoundingClientRect().top)
        }));
        const byRow = new Map();
        for (const c of cells) { if (!byRow.has(c.row)) byRow.set(c.row, new Set()); byRow.get(c.row).add(c.firstTop); }
        for (const [row, set] of byRow) if (set.size > 1) issues.push({ type: 'ia-cell-top-misaligned', row });
      }
      if (hash === '#tokens') {
        const bars = Array.from(d.querySelectorAll('.swatch-item')).map(item => ({
          row: Math.round(item.getBoundingClientRect().top / 10),
          barTop: Math.round(item.querySelector('.swatch-bar').getBoundingClientRect().top)
        }));
        const byRow = new Map();
        for (const b of bars) { if (!byRow.has(b.row)) byRow.set(b.row, new Set()); byRow.get(b.row).add(b.barTop); }
        for (const [row, set] of byRow) if (set.size > 1) issues.push({ type: 'swatch-misaligned', row });
      }
      if (hash === '#anti-patterns') {
        const rogueBtns = d.querySelectorAll('.spec-table button');
        if (rogueBtns.length > 0) issues.push({ type: 'unescaped-html-button-in-table', count: rogueBtns.length });
      }
      if (issues.length) report.push({ target: 'index.html' + hash + '@' + w, issues });
      ifr.remove();
    }
    // Bilingual EN i18n completeness + zero-CJK-leak + layout regression check
    for (const [w, hash] of [[1280, '#overview'], [375, '#overview'], [1280, '#tokens'], [375, '#tokens'], [1280, '#anti-patterns'], [1280, '#standards'], [1280, '#interactions'], [1280, '#adapters'], [1280, '#ai'], [1280, '#card:tpl-15-erp-power-grid-workbench']]) {
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:' + w + 'px;height:900px;border:0;display:block;';
      ifr.src = '/index.html?lang=en' + hash;
      document.body.appendChild(ifr);
      await new Promise(res => { ifr.onload = () => setTimeout(res, 220); });
      const d = ifr.contentDocument;
      const win = ifr.contentWindow;
      const issues = [];
      if (d.documentElement.scrollWidth > w + 1) issues.push({ type: 'en-index-overflow-x', sw: d.documentElement.scrollWidth, w });
      const chromeText = ((d.getElementById('sidebar')?.innerText || '') + '\\n' + (d.getElementById('mainPane')?.innerText || ''))
        .replace(/(^|\\s)中(\\s|$)/g, ' ');
      const cjkLeaks = chromeText.match(/[\\u4e00-\\u9fa5]+/g) || [];
      if (cjkLeaks.length) issues.push({ type: 'en-cjk-leak', samples: [...new Set(cjkLeaks)].slice(0, 6) });
      for (const el of d.querySelectorAll('.seg-btn, .btn, .cat-toggle')) {
        const cs = win.getComputedStyle(el);
        if (cs.display === 'none') continue;
        const r = el.getBoundingClientRect();
        if (r.height > 44) issues.push({ type: 'en-btn-wrapped', sel: el.className, h: Math.round(r.height) });
      }
      if (issues.length) report.push({ target: 'index.html?lang=en' + hash + '@' + w, issues });
      ifr.remove();
    }
    // Regression guard: ensure auto-fit iframes for templates without .stage never enter a 100vh ResizeObserver runaway loop
    for (const tplHash of ['#card:tpl-11-notion-knowledge-wiki', '#card:tpl-12-grafana-metrics-explorer', '#card:tpl-14-raycast-ai-command-hub']) {
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:1280px;height:900px;border:0;display:block;';
      ifr.src = '/index.html' + tplHash;
      document.body.appendChild(ifr);
      await new Promise(r => { ifr.onload = () => setTimeout(r, 420); });
      const inner = ifr.contentDocument && ifr.contentDocument.querySelector('.stage-canvas iframe');
      const h1 = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
      await new Promise(r => setTimeout(r, 320));
      const h2 = inner ? Math.round(inner.getBoundingClientRect().height) : 0;
      if (!inner || h2 < 450 || h2 > 2600 || Math.abs(h2 - h1) > 4) {
        report.push({ target: 'index.html' + tplHash, issues: [{ type: 'autofit-iframe-runaway-or-collapsed', h1, h2 }] });
      }
      ifr.remove();
    }
  }

  const auditOne = (w, c, dark) => new Promise((resolve) => {
    const ifr = document.createElement('iframe');
    ifr.style.cssText = 'width:' + w + 'px;height:620px;border:0;display:block;';
    ifr.src = '/' + c + '?embed=1&phone=1' + (dark ? '&theme=dark' : '');
    document.body.appendChild(ifr);
    ifr.onload = () => setTimeout(() => {
      const d = ifr.contentDocument;
      const win = ifr.contentWindow;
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
      if (issues.length) report.push({ target: c + '@' + w + (dark ? ':dark' : ''), issues });
      ifr.remove();
      resolve();
    }, 30);
  });

  const jobs = [];
  for (const c of comps) {
    jobs.push([320, c, false]);
    jobs.push([373, c, true]);
  }
  for (let i = 0; i < jobs.length; i += 8) {
    await Promise.all(jobs.slice(i, i + 8).map(([w, c, dk]) => auditOne(w, c, dk)));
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
  const CHUNK_SIZE = 32;
  const allDefects = [];
  const totalChunks = Math.max(1, Math.ceil(compHtml.length / CHUNK_SIZE));

  for (let ci = 0; ci < totalChunks; ci++) {
    const slice = compHtml.slice(ci * CHUNK_SIZE, (ci + 1) * CHUNK_SIZE);
    currentHarness = buildHarness(slice, ci === 0);
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--virtual-time-budget=22000',
      '--dump-dom',
      `http://127.0.0.1:${port}/__ci_audit__`,
    ];
    const { stdout } = await execFileAsync(chrome, args, {
      encoding: 'utf8',
      maxBuffer: 25 * 1024 * 1024,
      timeout: 60000,
    });
    const m = stdout.match(/<div id="out">([\s\S]*?)<\/div>/);
    if (!m) throw new Error(`Failed to read audit output from Chrome batch ${ci + 1}/${totalChunks}`);
    const defects = JSON.parse(m[1]);
    allDefects.push(...defects);
  }

  if (allDefects.length > 0) {
    console.error(`✗ Visual layout defects detected (${allDefects.length} targets):`);
    console.error(JSON.stringify(allDefects, null, 2));
    process.exit(1);
  }
  console.log(`✓ Headless Chrome multi-viewport Light/Dark audit passed: 0 defects across index.html + ${compHtml.length} demos!`);
} finally {
  server.close();
}
