#!/usr/bin/env node
/**
 * ai-ui-kb Dual-Theme WebP Thumbnail Generator (Zero Dependencies · Node 18+)
 * Pre-renders light/dark WebP snapshots for all demos into thumbs/light & thumbs/dark
 * so index.html loads instantaneously on GitHub Pages without mounting 16+ live iframes.
 *
 * Usage:
 *   npm run thumbs           # Generate missing thumbnails incrementally
 *   npm run thumbs -- --force # Regenerate all thumbnails
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const THUMBS_ROOT = path.join(ROOT, 'thumbs');
const FORCE = process.argv.includes('--force');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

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

function getItemViewport(c) {
  if (c.categoryId === 'templates') return { vw: 1280, vh: 800 };
  if (c.layout === 'wide') return { vw: 1120, vh: 700 };
  if (c.categoryId === 'h5-cards' || c.categoryId === 'h5-mobile') return { vw: 420, vh: 560 };
  if (c.categoryId === 'h5-overlays') return { vw: 440, vh: 540 };
  if (c.categoryId === 'h5-controls' || c.categoryId === 'h5-states') return { vw: 520, vh: 460 };
  if (c.categoryId === 'h5-ai') return { vw: 560, vh: 480 };
  return { vw: 680, vh: 460 };
}

function collectTasks() {
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
  const compLayer = reg.architecture.find((x) => x.id === 'components');
  const tplLayer = reg.architecture.find((x) => x.id === 'templates');
  const allItems = [];
  for (const cat of (compLayer?.categories || [])) {
    if (cat.status !== 'ready') continue;
    for (const it of (cat.items || [])) {
      allItems.push({ ...it, categoryId: cat.id });
    }
  }
  if (tplLayer && tplLayer.status === 'ready') {
    for (const it of (tplLayer.items || [])) {
      allItems.push({ ...it, categoryId: 'templates' });
    }
  }

  fs.mkdirSync(path.join(THUMBS_ROOT, 'light'), { recursive: true });
  fs.mkdirSync(path.join(THUMBS_ROOT, 'dark'), { recursive: true });

  const tasks = [];
  for (const it of allItems) {
    const vp = getItemViewport(it);
    const darkOut = path.join(THUMBS_ROOT, 'dark', `${it.id}.webp`);
    if (FORCE || !fs.existsSync(darkOut)) {
      tasks.push({ id: it.id, file: it.file, theme: 'dark', ...vp, outFile: darkOut });
    }
    const isDarkOnly = it.themeSupport === 'dark-only' || it.stageTone === 'dark';
    if (!isDarkOnly) {
      const lightOut = path.join(THUMBS_ROOT, 'light', `${it.id}.webp`);
      if (FORCE || !fs.existsSync(lightOut)) {
        tasks.push({ id: it.id, file: it.file, theme: 'light', ...vp, outFile: lightOut });
      }
    }
  }
  return { allCount: allItems.length, tasks };
}

class TabClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.loadResolvers = [];
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Page.loadEventFired') {
        const list = this.loadResolvers.splice(0);
        for (const r of list) r();
      }
      if (d.id && this.pending.has(d.id)) {
        const { res, rej } = this.pending.get(d.id);
        this.pending.delete(d.id);
        d.error ? rej(new Error(d.error.message)) : res(d.result);
      }
    };
    await this.send('Page.enable');
  }
  send(method, params = {}) {
    return new Promise((res, rej) => {
      const k = ++this.id;
      this.pending.set(k, { res, rej });
      this.ws.send(JSON.stringify({ id: k, method, params }));
    });
  }
  waitForLoad(timeoutMs = 5000) {
    return new Promise((res) => {
      const timer = setTimeout(res, timeoutMs);
      this.loadResolvers.push(() => {
        clearTimeout(timer);
        res();
      });
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

const chromeBin = findChrome();
if (!chromeBin) {
  console.error('Error: Headless Chrome not found.');
  process.exit(1);
}

const { allCount, tasks } = collectTasks();
if (!tasks.length) {
  console.log(`✓ All ${allCount} demos already have dual-theme WebP thumbnails (pass --force to rebuild).`);
  process.exit(0);
}

const server = http.createServer((req, res) => {
  const u = decodeURIComponent((req.url || '/').split('?')[0]);
  const fp = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();

const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-ui-kb-thumbs-'));
const cdpPort = 19500 + Math.floor(Math.random() * 400);
const chrome = spawn(chromeBin, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${profileDir}`,
  `--remote-debugging-port=${cdpPort}`,
  '--window-size=1280,800',
  'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });

let stderrBuf = '';
let chromeExited = false;
let devtoolsReady = false;
chrome.stderr.on('data', (chunk) => {
  const txt = String(chunk);
  if (stderrBuf.length < 4096) stderrBuf += txt;
  if (/DevTools listening on ws:\/\//.test(txt)) devtoolsReady = true;
});
chrome.on('exit', () => { chromeExited = true; });

const WORKERS = Math.min(6, tasks.length);
const clients = [];

try {
  // Wait for CDP endpoint (stderr signal + fallback polling)
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (chromeExited) break;
    if (devtoolsReady || i % 2 === 1) {
      try {
        const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (res.ok) { ready = true; break; }
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!ready) {
    throw new Error(`Chrome CDP failed to start${stderrBuf ? `:\n${stderrBuf.trim()}` : ''}`);
  }

  const initialTabs = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
  const wsUrls = initialTabs.filter((t) => t.type === 'page' && t.webSocketDebuggerUrl).map((t) => t.webSocketDebuggerUrl);
  while (wsUrls.length < WORKERS) {
    const tab = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
    if (tab?.webSocketDebuggerUrl) wsUrls.push(tab.webSocketDebuggerUrl);
  }

  for (let i = 0; i < WORKERS; i++) {
    const c = new TabClient(wsUrls[i]);
    await c.connect();
    clients.push(c);
  }

  let cursor = 0;
  let completed = 0;
  let totalBytes = 0;

  async function runWorker(client) {
    while (true) {
      const idx = cursor++;
      if (idx >= tasks.length) break;
      const t = tasks[idx];
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: t.vw,
        height: t.vh,
        deviceScaleFactor: 1.25,
        mobile: false
      });
      const loadP = client.waitForLoad(4500);
      await client.send('Page.navigate', {
        url: `http://127.0.0.1:${port}/${t.file}?embed=1&theme=${t.theme}&lang=zh`
      });
      await loadP;
      await new Promise((r) => setTimeout(r, 320));
      const { data } = await client.send('Page.captureScreenshot', { format: 'webp', quality: 76 });
      const buf = Buffer.from(data, 'base64');
      fs.writeFileSync(t.outFile, buf);
      totalBytes += buf.length;
      completed++;
      if (completed % 40 === 0 || completed === tasks.length) {
        console.log(`Generated ${completed}/${tasks.length} WebP thumbnails...`);
      }
    }
  }

  await Promise.all(clients.map((c) => runWorker(c)));

  let allFiles = 0;
  let allDiskBytes = 0;
  for (const sub of ['light', 'dark']) {
    const dir = path.join(THUMBS_ROOT, sub);
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.webp')) continue;
      allFiles++;
      allDiskBytes += fs.statSync(path.join(dir, f)).size;
    }
  }
  console.log(`✓ Generated ${completed} WebP thumbnails this run (${(totalBytes / 1024 / 1024).toFixed(2)} MB); total on disk: ${allFiles} files (${(allDiskBytes / 1024 / 1024).toFixed(2)} MB) for ${allCount} demos.`);
} finally {
  for (const c of clients) c.close();
  try { chrome.kill(); } catch {}
  try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  server.close();
}
