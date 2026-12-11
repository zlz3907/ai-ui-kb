#!/usr/bin/env node
/**
 * Automated Verification Suite for Config-Driven ErpDataGrid & TPL-15 Pre-M8 Fixes
 *
 * Verifies:
 *   1. Exact calendar month-end conversion (no hardcoded -28 / -31)
 *   2. Unified numeric comparison rules across top filter bar and column header AutoFilter
 *   3. Single headless engine driving both «销售台账» (48 rows) & «库存查询» (36 rows)
 *   4. Vue 3 ErpDataGrid.vue SFC structure & zero hardcoded business field names
 *   5. Real Headless Chrome DOM E2E test of templates/erp-power-grid-workbench.html
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

import {
  UNDEFINED_OPTION_VALUE,
  computeColumnAggregation,
  convertDateRangeGranularity,
  createDefaultFilterState,
  describeActiveFilters,
  evalNumericComparison,
  filterAndSortRows,
  getLastDayOfMonth,
  getVisibleFilterFields,
  matchColumnNumericFilter,
  monthToRangeEndIso,
  monthToRangeStartIso,
  resolveDateRangeBounds,
} from '../adapters/headless/erp-grid-engine.js';

import {
  inventoryQueryConfig,
  salesLedgerConfig,
} from '../adapters/headless/erp-grid-presets.js';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

/* ── 1. Exact Calendar Month-End Date Conversion Tests ── */
{
  assert.equal(getLastDayOfMonth(2026, 4), 30);
  assert.equal(getLastDayOfMonth(2026, 3), 31);
  assert.equal(getLastDayOfMonth(2026, 2), 28);
  assert.equal(getLastDayOfMonth(2024, 2), 29);
  assert.equal(getLastDayOfMonth(2028, 2), 29);

  assert.equal(monthToRangeStartIso('2026-04'), '2026-04-01');
  assert.equal(monthToRangeEndIso('2026-04'), '2026-04-30');
  assert.equal(monthToRangeEndIso('2026-03'), '2026-03-31');
  assert.equal(monthToRangeEndIso('2026-02'), '2026-02-28');
  assert.equal(monthToRangeEndIso('2024-02'), '2024-02-29');
  assert.equal(monthToRangeEndIso('2028-02'), '2028-02-29');

  const monthState = convertDateRangeGranularity(
    {
      basis: 'auditDate',
      granularity: 'day',
      fromOn: true,
      from: '2026-04-10',
      toOn: true,
      to: '2026-04-15',
    },
    'month'
  );
  assert.equal(monthState.granularity, 'month');
  assert.equal(monthState.monthFrom, '2026-04');
  assert.equal(monthState.monthTo, '2026-04');

  const dayState = convertDateRangeGranularity(monthState, 'day');
  assert.equal(dayState.granularity, 'day');
  assert.equal(dayState.basis, 'auditDate');
  assert.equal(dayState.from, '2026-04-01');
  assert.equal(dayState.to, '2026-04-30');

  const boundsMonth = resolveDateRangeBounds(monthState, true);
  const boundsDay = resolveDateRangeBounds(dayState, true);
  assert.deepEqual(boundsMonth, boundsDay);
  assert.equal(boundsDay.endBound, '2026-04-30 23:59:59');
  console.log('✓ 1. Exact calendar month-end conversion tests passed');
}

/* ── 2. Unified Numeric Comparison Tests (Top Bar vs Column AutoFilter) ── */
{
  const samples = [0, 10, 20, 30, -5, null, undefined, '', '   '];
  const pairs = [
    ['eq', '0', '=0'],
    ['eq', '0', '0'],
    ['gt', '0', '>0'],
    ['gte', '0', '>=0'],
    ['lt', '10', '<10'],
    ['lte', '10', '<=10'],
    ['neq', '0', '!=0'],
  ];

  for (const [op, val, afExpr] of pairs) {
    const topRes = samples.map((s) => evalNumericComparison(s, op, val));
    const afRes = samples.map((s) => matchColumnNumericFilter(s, afExpr));
    assert.deepEqual(afRes, topRes, `Mismatch between top(${op} ${val}) and AutoFilter(${afExpr})`);
  }

  // Strictly match 0 only for '=0' and '0' (exclude 10, 20, 30, null, undefined, '')
  assert.deepEqual(
    samples.filter((s) => matchColumnNumericFilter(s, '=0')),
    [0]
  );
  assert.deepEqual(
    samples.filter((s) => matchColumnNumericFilter(s, '0')),
    [0]
  );
  assert.deepEqual(
    samples.filter((s) => matchColumnNumericFilter(s, '0~20')),
    [0, 10, 20]
  );
  assert.equal(matchColumnNumericFilter(null, '=0'), false);
  assert.equal(matchColumnNumericFilter('', '=0'), false);
  assert.equal(matchColumnNumericFilter(10, '=0'), false);
  assert.equal(matchColumnNumericFilter(20, '=0'), false);
  console.log('✓ 2. Unified numeric filter parity tests passed');
}

/* ── 3. Dual-Table Config-Driven Engine Tests (Sales Ledger + Inventory Query) ── */
{
  // 3a. Sales Ledger (48 rows)
  assert.equal(salesLedgerConfig.rows.length, 48);
  assert.equal(getVisibleFilterFields(salesLedgerConfig.filterSchema, 'minimal').length, 2);
  assert.equal(getVisibleFilterFields(salesLedgerConfig.filterSchema, 'standard').length, 4);
  assert.equal(getVisibleFilterFields(salesLedgerConfig.filterSchema, 'full').length, 9);

  // Warehouse '华东总仓' OR Undefined === 17
  const fsWh = createDefaultFilterState(salesLedgerConfig.filterSchema);
  fsWh.warehouse = ['华东总仓', UNDEFINED_OPTION_VALUE];
  const whRows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: fsWh,
    columns: salesLedgerConfig.columns,
  });
  assert.equal(whRows.length, 17);

  // April 27 afternoon timestamp kept when to='2026-04-27'
  const fsApr27 = createDefaultFilterState(salesLedgerConfig.filterSchema);
  fsApr27.dateRange = { ...fsApr27.dateRange, from: '2026-04-27', to: '2026-04-27' };
  const apr27Rows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: fsApr27,
    columns: salesLedgerConfig.columns,
  });
  assert.ok(apr27Rows.some((r) => r.orderAt === '2026-04-27 22:35:00'));

  // Duplicate-name customer CUS-1009 === 9
  const fsCust = createDefaultFilterState(salesLedgerConfig.filterSchema);
  fsCust.customerIds = ['CUS-1009'];
  const custRows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: fsCust,
    columns: salesLedgerConfig.columns,
  });
  assert.equal(custRows.length, 9);
  assert.ok(custRows.every((r) => r.customerCode === 'CUS-1009'));

  // Numeric stockAgeDays = 0 (top bar & AutoFilter '=0') === 6
  const fsZero = createDefaultFilterState(salesLedgerConfig.filterSchema);
  fsZero.numeric = { field: 'stockAgeDays', op: 'eq', val: '0', val2: '' };
  const topZeroRows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: fsZero,
    columns: salesLedgerConfig.columns,
  });
  const afZeroRows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: createDefaultFilterState(salesLedgerConfig.filterSchema),
    autoFilters: { stockAgeDays: '=0' },
    columns: salesLedgerConfig.columns,
  });
  assert.equal(topZeroRows.length, 6);
  assert.equal(afZeroRows.length, 6);
  assert.deepEqual(afZeroRows.map((r) => r.id), topZeroRows.map((r) => r.id));

  // Month 2026-04 -> Day on auditDate keeps 2026-04-29 & 2026-04-30
  const fsAuditApr = createDefaultFilterState(salesLedgerConfig.filterSchema);
  fsAuditApr.dateRange = convertDateRangeGranularity(
    { basis: 'auditDate', granularity: 'month', fromOn: true, monthFrom: '2026-04', toOn: true, monthTo: '2026-04' },
    'day'
  );
  const auditAprRows = filterAndSortRows(salesLedgerConfig.rows, {
    filterSchema: salesLedgerConfig.filterSchema,
    filterState: fsAuditApr,
    columns: salesLedgerConfig.columns,
  });
  assert.ok(auditAprRows.some((r) => r.auditDate === '2026-04-29'));
  assert.ok(auditAprRows.some((r) => r.auditDate === '2026-04-30'));

  // 3b. Inventory Query (36 rows) — using the EXACT SAME engine functions!
  assert.equal(inventoryQueryConfig.rows.length, 36);
  assert.equal(getVisibleFilterFields(inventoryQueryConfig.filterSchema, 'minimal').length, 2);
  assert.equal(getVisibleFilterFields(inventoryQueryConfig.filterSchema, 'standard').length, 4);
  assert.equal(getVisibleFilterFields(inventoryQueryConfig.filterSchema, 'full').length, 9);

  // StockAgeDays = 0 (top bar & AutoFilter '=0') === 5, strictly excluding 10, 20, null
  const invZeroTop = createDefaultFilterState(inventoryQueryConfig.filterSchema);
  invZeroTop.numeric = { field: 'stockAgeDays', op: 'eq', val: '0', val2: '' };
  const invTopRows = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: invZeroTop,
    columns: inventoryQueryConfig.columns,
  });
  const invAfRows = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: createDefaultFilterState(inventoryQueryConfig.filterSchema),
    autoFilters: { stockAgeDays: '=0' },
    columns: inventoryQueryConfig.columns,
  });
  assert.equal(invTopRows.length, 5);
  assert.equal(invAfRows.length, 5);
  assert.ok(invAfRows.every((r) => r.stockAgeDays === 0));

  // AvailableQty = 0 (top bar & AutoFilter '=0') === 4, strictly excluding 10, 20, null
  const invQtyAf = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: createDefaultFilterState(inventoryQueryConfig.filterSchema),
    autoFilters: { availableQty: '=0' },
    columns: inventoryQueryConfig.columns,
  });
  assert.equal(invQtyAf.length, 4);
  assert.ok(invQtyAf.every((r) => r.availableQty === 0));

  // Month 2026-04 -> Day on lastInDate preserves 2026-04-29 & 2026-04-30
  const invApr = createDefaultFilterState(inventoryQueryConfig.filterSchema);
  invApr.dateRange = convertDateRangeGranularity(
    { basis: 'lastInDate', granularity: 'month', fromOn: true, monthFrom: '2026-04', toOn: true, monthTo: '2026-04' },
    'day'
  );
  const invAprRows = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: invApr,
    columns: inventoryQueryConfig.columns,
  });
  assert.ok(invAprRows.some((r) => r.lastInDate === '2026-04-29'));
  assert.ok(invAprRows.some((r) => r.lastInDate === '2026-04-30'));

  // Duplicate-name supplier SUP-2009 distinct from SUP-2002
  const invSup = createDefaultFilterState(inventoryQueryConfig.filterSchema);
  invSup.supplierIds = ['SUP-2009'];
  const invSupRows = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: invSup,
    columns: inventoryQueryConfig.columns,
  });
  assert.ok(invSupRows.length > 0);
  assert.ok(invSupRows.every((r) => r.supplierId === 'SUP-2009'));

  // Tri-state frozen + rule belowSafety + active chips
  const invCombo = createDefaultFilterState(inventoryQueryConfig.filterSchema);
  invCombo.frozenTri = 'yes';
  invCombo.belowSafety = true;
  const invComboRows = filterAndSortRows(inventoryQueryConfig.rows, {
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: invCombo,
    columns: inventoryQueryConfig.columns,
  });
  assert.ok(invComboRows.every((r) => r.frozenStatus === '已冻结' && r.belowSafety === true));
  const chips = describeActiveFilters({
    filterSchema: inventoryQueryConfig.filterSchema,
    filterState: invCombo,
    columns: inventoryQueryConfig.columns,
    entityCatalogs: inventoryQueryConfig.entityCatalogs,
  });
  assert.equal(chips.length, 2);

  // Aggregation skips null stockAgeDays instead of coercing null -> 0
  const avgCol = inventoryQueryConfig.columns.find((c) => c.key === 'stockAgeDays');
  const avgVal = computeColumnAggregation(inventoryQueryConfig.rows, avgCol, 'AVG');
  const nonNullAges = inventoryQueryConfig.rows.map((r) => r.stockAgeDays).filter((x) => x !== null);
  const expectedAvg = nonNullAges.reduce((a, b) => a + b, 0) / nonNullAges.length;
  assert.ok(Math.abs(avgVal - expectedAvg) < 1e-9);

  console.log('✓ 3. Dual-table config-driven engine tests passed (Sales 48 + Inventory 36)');
}

/* ── 4. Vue 3 SFC Structure & Zero Hardcoded Field Check ── */
{
  const vueFiles = [
    'adapters/vue3/erp-grid/ErpDataGrid.vue',
    'adapters/vue3/erp-grid/useErpDataGrid.ts',
    'adapters/vue3/erp-grid/presets.ts',
    'adapters/vue3/erp-grid/ErpDataGridExample.vue',
    'adapters/vue3/erp-grid/index.ts',
  ];
  for (const vf of vueFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, vf)), `Missing Vue file: ${vf}`);
  }
  const sfc = fs.readFileSync(path.join(ROOT, 'adapters/vue3/erp-grid/ErpDataGrid.vue'), 'utf8');
  assert.ok(sfc.includes('<script setup lang="ts">'), 'ErpDataGrid.vue missing <script setup lang="ts">');
  assert.ok(sfc.includes('<template>'), 'ErpDataGrid.vue missing <template>');
  assert.ok(sfc.includes('<style scoped>'), 'ErpDataGrid.vue missing <style scoped>');

  const forbiddenBusinessKeys = [
    'docNo',
    'stockAgeDays',
    'warehouseValues',
    'customerIds',
    'orderDate',
    'auditDate',
    'skuCode',
    'supplierId',
  ];
  for (const fk of forbiddenBusinessKeys) {
    assert.ok(!sfc.includes(fk), `ErpDataGrid.vue must not hardcode business field "${fk}"`);
  }
  console.log('✓ 4. Vue 3 ErpDataGrid.vue SFC structure & zero-hardcoding check passed');
}

/* ── 5. Real Headless Chrome DOM E2E Test on TPL-15 Workbench ── */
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

const chrome = findChrome();
if (!chrome) {
  console.log('! Chrome not found — skipped Headless Chrome E2E DOM check');
  process.exit(0);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const e2eHarness = `<!DOCTYPE html><html><body>
<div id="e2e-result">RUNNING</div>
<script>
(async () => {
  const ifr = document.createElement('iframe');
  ifr.style.cssText = 'width:1360px;height:900px;border:0;display:block;';
  ifr.src = '/templates/erp-power-grid-workbench.html?lang=zh';
  document.body.appendChild(ifr);
  await new Promise(res => { ifr.onload = () => setTimeout(res, 150); });

  const d = ifr.contentDocument;
  const w = ifr.contentWindow;
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
  const tick = () => new Promise(r => setTimeout(r, 40));

  // A. Sales Ledger baseline (48 rows)
  assert(d.getElementById('topMatchCount').textContent.trim() === '48 / 48 单', 'Sales initial count should be 48 / 48 单, got ' + d.getElementById('topMatchCount').textContent);

  // Toggle AutoFilter and type '=0' into stockAgeDays -> must be 6 rows (NOT 12 with 10/20/30/40/50/60)
  d.getElementById('btnToggleAutoFilter').click();
  await tick();
  const afAge = d.querySelector('[data-af-col="stockAgeDays"]');
  afAge.value = '=0';
  afAge.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  assert(d.getElementById('topMatchCount').textContent.trim() === '6 / 48 单', 'Sales AutoFilter =0 should yield 6 / 48 单, got ' + d.getElementById('topMatchCount').textContent);

  // Clear AutoFilter, test top numeric = 0 -> must also be 6 rows
  afAge.value = '';
  afAge.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  const topNum = d.querySelector('[data-flt-key="numeric"][data-flt-part="numVal"]');
  topNum.value = '0';
  topNum.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  assert(d.getElementById('topMatchCount').textContent.trim() === '6 / 48 单', 'Sales top numeric 0 should yield 6 / 48 单');
  d.getElementById('btnReset').click();
  await tick();

  // Month 2026-04 -> Day on Sales Ledger -> dateTo must be 2026-04-30 (not -28!)
  d.querySelector('[data-flt-key="dateRange"][data-flt-part="gran"][data-gran-val="month"]').click();
  await tick();
  const mf = d.querySelector('[data-flt-key="dateRange"][data-flt-part="monthFrom"]');
  const mt = d.querySelector('[data-flt-key="dateRange"][data-flt-part="monthTo"]');
  mf.value = '2026-04'; mf.dispatchEvent(new w.Event('change', { bubbles: true }));
  mt.value = '2026-04'; mt.dispatchEvent(new w.Event('change', { bubbles: true }));
  await tick();
  d.querySelector('[data-flt-key="dateRange"][data-flt-part="gran"][data-gran-val="day"]').click();
  await tick();
  const dt = d.querySelector('[data-flt-key="dateRange"][data-flt-part="to"]');
  assert(dt.value === '2026-04-30', 'Sales Month 2026-04 -> Day dateTo expected 2026-04-30, got ' + dt.value);

  // Switch basis to auditDate -> must keep 2026-04-30 & include Apr 29/30 audit records
  const basisSel = d.querySelector('[data-flt-key="dateRange"][data-flt-part="basis"]');
  basisSel.value = 'auditDate';
  basisSel.dispatchEvent(new w.Event('change', { bubbles: true }));
  await tick();
  assert(d.querySelector('[data-flt-key="dateRange"][data-flt-part="to"]').value === '2026-04-30', 'Basis switch must preserve 2026-04-30');
  assert(d.getElementById('topMatchCount').textContent !== '0 / 48 单', 'Audit date April range should match rows');

  // B. Switch to Inventory Query («库存查询», 36 rows)
  d.querySelector('[data-table-id="inventory"]').click();
  await tick();
  assert(d.getElementById('wbTitle').textContent.includes('库存查询'), 'Title should switch to 库存查询');
  assert(d.getElementById('topMatchCount').textContent.trim() === '36 / 36 条', 'Inventory initial count should be 36 / 36 条');
  assert(d.querySelector('[data-flt-key="supplierIds"]') !== null, 'Filter bar should render supplierIds from inventory schema');
  assert(d.querySelector('[data-flt-key="frozenTri"]') !== null, 'Filter bar should render frozenTri from inventory schema');
  assert(d.querySelector('[data-flt-key="belowSafety"]') !== null, 'Filter bar should render belowSafety from inventory schema');

  // AutoFilter =0 on stockAgeDays -> exact 5 rows (zero 10, 20, or null!)
  const invAfAge = d.querySelector('[data-af-col="stockAgeDays"]');
  invAfAge.value = '=0';
  invAfAge.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  assert(d.getElementById('topMatchCount').textContent.trim() === '5 / 36 条', 'Inventory AutoFilter =0 stockAgeDays expected 5 / 36 条, got ' + d.getElementById('topMatchCount').textContent);
  const ageCells = Array.from(d.querySelectorAll('#tableBody td[data-cell-col="stockAgeDays"]')).map(td => td.textContent.trim());
  assert(ageCells.length === 5 && ageCells.every(v => v === '0'), 'Every matched stockAgeDays cell must be 0, got ' + JSON.stringify(ageCells));

  // Clear AutoFilter stockAgeDays, test AutoFilter =0 on availableQty -> exact 4 rows
  invAfAge.value = ''; invAfAge.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  const invAfQty = d.querySelector('[data-af-col="availableQty"]');
  invAfQty.value = '=0'; invAfQty.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick();
  assert(d.getElementById('topMatchCount').textContent.trim() === '4 / 36 条', 'Inventory AutoFilter =0 availableQty expected 4 / 36 条');

  // Reset -> restores 36 / 36 条 and keeps column chooser independence
  d.getElementById('btnColChooser').click();
  await tick();
  const binVis = d.querySelector('[data-cc-vis="binLocation"]');
  binVis.click();
  await tick();
  assert(!d.querySelector('[data-af-col="binLocation"]'), 'Hidden binLocation column should disappear');
  d.getElementById('btnReset').click();
  await tick();
  assert(d.getElementById('topMatchCount').textContent.trim() === '36 / 36 条', 'Reset should restore 36 / 36 条');
  assert(!d.querySelector('[data-af-col="binLocation"]'), 'Reset filters must preserve hidden binLocation column');

  // Month 2026-04 -> Day on Inventory -> dateTo must be 2026-04-30 with Apr 29 & 30 rows present
  d.querySelector('[data-flt-key="dateRange"][data-flt-part="gran"][data-gran-val="month"]').click();
  await tick();
  const imf = d.querySelector('[data-flt-key="dateRange"][data-flt-part="monthFrom"]');
  const imt = d.querySelector('[data-flt-key="dateRange"][data-flt-part="monthTo"]');
  imf.value = '2026-04'; imf.dispatchEvent(new w.Event('change', { bubbles: true }));
  imt.value = '2026-04'; imt.dispatchEvent(new w.Event('change', { bubbles: true }));
  await tick();
  d.querySelector('[data-flt-key="dateRange"][data-flt-part="gran"][data-gran-val="day"]').click();
  await tick();
  assert(d.querySelector('[data-flt-key="dateRange"][data-flt-part="to"]').value === '2026-04-30', 'Inventory Month 2026-04 -> Day dateTo expected 2026-04-30');
  const datesShown = Array.from(d.querySelectorAll('#tableBody td[data-cell-col="lastInDate"]')).map(td => td.textContent.trim());
  assert(datesShown.includes('2026-04-30') && datesShown.includes('2026-04-29'), 'Inventory April day range must include 2026-04-29 and 2026-04-30');

  document.getElementById('e2e-result').textContent = 'PASS';
})().catch(err => {
  document.getElementById('e2e-result').textContent = 'FAIL:' + (err && err.stack ? err.stack : String(err));
});
</script>
</body></html>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/__e2e__') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(e2eHarness);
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
  const { stdout } = await execFileAsync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--virtual-time-budget=15000',
      '--dump-dom',
      `http://127.0.0.1:${port}/__e2e__`,
    ],
    { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024, timeout: 45000 }
  );
  const m = stdout.match(/<div id="e2e-result">([\s\S]*?)<\/div>/);
  assert.ok(m, 'Could not parse E2E result from Chrome output');
  assert.equal(m[1], 'PASS', `Chrome E2E failed: ${m[1]}`);
  console.log('✓ 5. Headless Chrome TPL-15 dual-table E2E DOM verification passed');
} finally {
  server.close();
}
