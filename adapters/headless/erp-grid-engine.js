/**
 * ai-ui-kb Headless ERP Filter & DataGrid Engine (Zero Dependencies · Pure ESM)
 *
 * Single source of truth for:
 * - Schema-driven progressive filter state & evaluation (minimal / standard / full)
 * - Unified numeric parsing & comparison (0 is valid, empty/null/undefined never coerce to 0,
 *   AutoFilter and top numeric filter share identical rules)
 * - Exact calendar month-end conversion (2026-04 -> 2026-04-30, leap years handled)
 * - 16-operator recursive AND/OR AST evaluation (FM-23)
 * - Unified active filter chip generation & single-chip / full reset
 * - Column sorting & full-dataset aggregations (SUM / AVG / COUNT / MIN / MAX / FORMULA)
 */

export const UNDEFINED_OPTION_VALUE = '__UNDEF__';

export const TIER_RANK = Object.freeze({
  minimal: 1,
  standard: 2,
  full: 3,
});

export const AST_OPERATORS = Object.freeze([
  { id: 'eq', label: '等于 (=)', args: 1 },
  { id: 'neq', label: '不等于 (≠)', args: 1 },
  { id: 'contains', label: '包含', args: 1 },
  { id: 'not_contains', label: '不包含', args: 1 },
  { id: 'starts_with', label: '开头是', args: 1 },
  { id: 'ends_with', label: '结尾是', args: 1 },
  { id: 'gt', label: '大于 (>)', args: 1 },
  { id: 'gte', label: '大于等于 (≥)', args: 1 },
  { id: 'lt', label: '小于 (<)', args: 1 },
  { id: 'lte', label: '小于等于 (≤)', args: 1 },
  { id: 'between', label: '介于', args: 2 },
  { id: 'not_between', label: '不介于', args: 2 },
  { id: 'in', label: '属于集合 (逗号分隔)', args: 1 },
  { id: 'not_in', label: '不属于集合', args: 1 },
  { id: 'is_empty', label: '为空', args: 0 },
  { id: 'is_not_empty', label: '不为空', args: 0 },
]);

const TEXT_OP_LABELS = Object.freeze({
  contains: '包含',
  eq: '=',
  starts_with: '前缀',
  ends_with: '后缀',
});

const NUM_OP_LABELS = Object.freeze({
  eq: '=',
  neq: '≠',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  between: '区间',
  not_between: '非区间',
});

/* ── Date Helpers (Exact Calendar Month-End Boundaries) ── */

/**
 * Returns the exact last calendar day (28..31) for a 1-based month.
 * @param {number} year
 * @param {number} month 1..12
 * @returns {number}
 */
export function getLastDayOfMonth(year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 31;
  }
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Converts YYYY-MM to YYYY-MM-01.
 * @param {string} ym
 * @returns {string}
 */
export function monthToRangeStartIso(ym) {
  const m = String(ym || '').trim().match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return '';
  return `${m[1]}-${m[2]}-01`;
}

/**
 * Converts YYYY-MM to exact YYYY-MM-<lastDay> (e.g. 2026-04 -> 2026-04-30, 2024-02 -> 2024-02-29).
 * @param {string} ym
 * @returns {string}
 */
export function monthToRangeEndIso(ym) {
  const m = String(ym || '').trim().match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return '';
  const lastDay = String(getLastDayOfMonth(year, month)).padStart(2, '0');
  return `${m[1]}-${m[2]}-${lastDay}`;
}

/**
 * Converts date-range filter state between 'day' and 'month' granularity while
 * preserving basis, enabled flags, and exact month-start / month-end days.
 * @param {object} rangeState
 * @param {'day'|'month'} targetGran
 */
export function convertDateRangeGranularity(rangeState, targetGran) {
  const cur = rangeState && typeof rangeState === 'object' ? { ...rangeState } : {};
  const gran = targetGran === 'month' ? 'month' : 'day';
  if (gran === 'month') {
    const fromIso = String(cur.from || '').trim();
    const toIso = String(cur.to || '').trim();
    return {
      ...cur,
      granularity: 'month',
      monthFrom: fromIso ? fromIso.slice(0, 7) : (cur.monthFrom || ''),
      monthTo: toIso ? toIso.slice(0, 7) : (cur.monthTo || ''),
    };
  }
  const mf = String(cur.monthFrom || '').trim();
  const mt = String(cur.monthTo || '').trim();
  return {
    ...cur,
    granularity: 'day',
    from: monthToRangeStartIso(mf) || cur.from || '',
    to: monthToRangeEndIso(mt) || cur.to || '',
  };
}

/**
 * Resolves inclusive/exclusive timestamp bounds for a date-range filter state.
 * @param {object} rangeState
 * @param {boolean} [inclusiveEndOfDay=true]
 */
export function resolveDateRangeBounds(rangeState, inclusiveEndOfDay = true) {
  const r = rangeState || {};
  const isMonth = r.granularity === 'month';
  const startIso = isMonth ? monthToRangeStartIso(r.monthFrom) : String(r.from || '').trim();
  const endIso = isMonth ? monthToRangeEndIso(r.monthTo) : String(r.to || '').trim();
  return {
    startBound: startIso ? `${startIso} 00:00:00` : '',
    endBound: endIso ? `${endIso} ${inclusiveEndOfDay ? '23:59:59' : '00:00:00'}` : '',
  };
}

/* ── Unified Numeric Parsing & Comparison (0 is Valid, No String Coercion) ── */

/**
 * Converts a value to a finite number, returning NaN for null/undefined/empty/booleans/non-finite.
 * Crucially: 0 and '0' return 0; '' and null return NaN (never 0).
 * @param {unknown} v
 * @returns {number}
 */
export function toFiniteNumber(v) {
  if (v === null || v === undefined || typeof v === 'boolean') return NaN;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  const s = String(v).trim();
  if (!s) return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Checks whether an input represents a valid finite number (0 returns true).
 * @param {unknown} v
 * @returns {boolean}
 */
export function hasNumericInput(v) {
  return !Number.isNaN(toFiniteNumber(v));
}

/**
 * Evaluates a strict numeric comparison between cellVal and target(s).
 * Empty/null/NaN cell values ALWAYS return false (except when neither bound is provided for 'between').
 * @param {unknown} cellVal
 * @param {string} op
 * @param {unknown} val1
 * @param {unknown} [val2]
 * @returns {boolean}
 */
export function evalNumericComparison(cellVal, op, val1, val2) {
  const has1 = hasNumericInput(val1);
  const has2 = hasNumericInput(val2);

  if (op === 'between' || op === 'not_between') {
    if (!has1 && !has2) return true;
    const actual = toFiniteNumber(cellVal);
    if (Number.isNaN(actual)) return false;
    const n1 = has1 ? toFiniteNumber(val1) : -Infinity;
    const n2 = has2 ? toFiniteNumber(val2) : Infinity;
    const lo = has1 && has2 ? Math.min(n1, n2) : n1;
    const hi = has1 && has2 ? Math.max(n1, n2) : n2;
    const inside = actual >= lo && actual <= hi;
    return op === 'between' ? inside : !inside;
  }

  if (!has1) return true;
  const actual = toFiniteNumber(cellVal);
  if (Number.isNaN(actual)) return false;
  const target = toFiniteNumber(val1);

  switch (op) {
    case 'eq': return actual === target;
    case 'neq': return actual !== target;
    case 'gt': return actual > target;
    case 'gte': return actual >= target;
    case 'lt': return actual < target;
    case 'lte': return actual <= target;
    default: return actual === target;
  }
}

/**
 * Parses a column header AutoFilter numeric expression (e.g. '=0', '0', '>=10', '!=0', '0~20', '10..50').
 * @param {string} rawExpr
 */
export function parseColumnNumericExpr(rawExpr) {
  const trimmed = String(rawExpr == null ? '' : rawExpr).trim();
  if (!trimmed) return { kind: 'empty' };
  if (/^(=|!=|<>|>=|<=|>|<|-)$/.test(trimmed)) return { kind: 'pending' };

  const rangeMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*(?:\.\.|~)\s*(-?\d+(?:\.\d+)?)$/);
  if (rangeMatch) {
    return {
      kind: 'valid',
      op: 'between',
      val1: Number(rangeMatch[1]),
      val2: Number(rangeMatch[2]),
    };
  }

  const opMatch = trimmed.match(/^(>=|<=|!=|<>|>|<|=)?\s*(-?\d+(?:\.\d+)?)$/);
  if (opMatch) {
    const rawOp = opMatch[1] || '=';
    const opMap = {
      '=': 'eq',
      '!=': 'neq',
      '<>': 'neq',
      '>': 'gt',
      '>=': 'gte',
      '<': 'lt',
      '<=': 'lte',
    };
    return {
      kind: 'valid',
      op: opMap[rawOp] || 'eq',
      val1: Number(opMatch[2]),
    };
  }

  return { kind: 'invalid' };
}

/**
 * Matches a numeric cell value against a column AutoFilter expression using the
 * exact same strict numeric rules as the top filter bar (no substring fallback!).
 * @param {unknown} cellVal
 * @param {string} rawExpr
 * @returns {boolean}
 */
export function matchColumnNumericFilter(cellVal, rawExpr) {
  const parsed = parseColumnNumericExpr(rawExpr);
  if (parsed.kind === 'empty' || parsed.kind === 'pending') return true;
  if (parsed.kind === 'invalid') return false;
  return evalNumericComparison(cellVal, parsed.op, parsed.val1, parsed.val2);
}

/* ── Text, Option & AST Evaluators ── */

export function matchTextOp(haystack, needle, op = 'contains') {
  const a = String(haystack == null ? '' : haystack).trim().toLowerCase();
  const b = String(needle == null ? '' : needle).trim().toLowerCase();
  if (!b) return true;
  if (op === 'eq') return a === b;
  if (op === 'starts_with') return a.indexOf(b) === 0;
  if (op === 'ends_with') return a.length >= b.length && a.slice(-b.length) === b;
  return a.indexOf(b) !== -1;
}

export function matchOptionValues(cellVal, selectedVals) {
  if (!Array.isArray(selectedVals) || selectedVals.length === 0) return true;
  const s = cellVal == null ? '' : String(cellVal).trim();
  for (let i = 0; i < selectedVals.length; i++) {
    const sv = selectedVals[i];
    if (sv === UNDEFINED_OPTION_VALUE) {
      if (s === '') return true;
    } else if (s === sv) {
      return true;
    }
  }
  return false;
}

export function isNumericColumnType(type) {
  return type === 'number' || type === 'currency' || type === 'percent';
}

export function evalAstCondition(row, cond, fields = []) {
  const fieldDef = fields.find((f) => f.key === cond.field);
  const raw = row[cond.field];
  const isNum = Boolean(fieldDef && isNumericColumnType(fieldDef.type));
  const op = cond.op;
  const sRaw = raw == null ? '' : String(raw).trim();
  const sVal = (cond.val == null ? '' : String(cond.val)).trim();
  const sVal2 = (cond.val2 == null ? '' : String(cond.val2)).trim();

  if (op === 'is_empty') return sRaw === '';
  if (op === 'is_not_empty') return sRaw !== '';
  if (op === 'contains') return sRaw.toLowerCase().indexOf(sVal.toLowerCase()) !== -1;
  if (op === 'not_contains') return sRaw.toLowerCase().indexOf(sVal.toLowerCase()) === -1;
  if (op === 'starts_with') return sRaw.toLowerCase().indexOf(sVal.toLowerCase()) === 0;
  if (op === 'ends_with') {
    const lowR = sRaw.toLowerCase();
    const lowV = sVal.toLowerCase();
    return lowV === '' ? true : lowR.slice(-lowV.length) === lowV;
  }
  if (op === 'in' || op === 'not_in') {
    const parts = sVal.split(/[,，]/).map((p) => p.trim().toLowerCase()).filter(Boolean);
    const hit = parts.indexOf(sRaw.toLowerCase()) !== -1;
    return op === 'in' ? hit : !hit;
  }

  if (isNum) {
    if (op === 'neq' && !hasNumericInput(sVal)) return true;
    return evalNumericComparison(raw, op, sVal, sVal2);
  }

  const a = sRaw.toLowerCase();
  const b = sVal.toLowerCase();
  const c = sVal2.toLowerCase();
  if (op === 'eq') return a === b;
  if (op === 'neq') return a !== b;
  if (op === 'gt') return a > b;
  if (op === 'gte') return a >= b;
  if (op === 'lt') return a < b;
  if (op === 'lte') return a <= b;
  if (op === 'between') return a >= (b < c ? b : c) && a <= (b > c ? b : c);
  if (op === 'not_between') return a < (b < c ? b : c) || a > (b > c ? b : c);
  return true;
}

export function evalFilterAst(row, node, fields = []) {
  if (!node) return true;
  if (node.kind === 'cond') return evalAstCondition(row, node, fields);
  if (!Array.isArray(node.children) || node.children.length === 0) return true;
  if (node.logic === 'AND') {
    for (let i = 0; i < node.children.length; i++) {
      if (!evalFilterAst(row, node.children[i], fields)) return false;
    }
    return true;
  }
  for (let j = 0; j < node.children.length; j++) {
    if (evalFilterAst(row, node.children[j], fields)) return true;
  }
  return false;
}

export function formatAstToText(node, fields = []) {
  if (!node) return '';
  if (node.kind === 'cond') {
    const f = fields.find((x) => x.key === node.field);
    const op = AST_OPERATORS.find((x) => x.id === node.op);
    const fLabel = f ? (f.customLabel || f.label) : node.field;
    const opLabel = op ? op.label.split(' ')[0] : node.op;
    if (op && op.args === 0) return `[${fLabel}] ${opLabel}`;
    if (op && op.args === 2) return `[${fLabel}] ${opLabel} '${node.val}' ~ '${node.val2}'`;
    return `[${fLabel}] ${opLabel} '${node.val}'`;
  }
  if (!Array.isArray(node.children) || !node.children.length) return '(空条件组)';
  return `(${node.children.map((ch) => formatAstToText(ch, fields)).join(` ${node.logic} `)})`;
}

/* ── Schema-Driven Filter State & Unified Pipeline ── */

export function withFilterTier(filterSchema, tier) {
  return {
    ...(filterSchema || {}),
    tier: tier || (filterSchema && filterSchema.tier) || 'full',
  };
}

export function getVisibleFilterFields(filterSchema, activeTier) {
  if (!filterSchema || !Array.isArray(filterSchema.fields)) return [];
  const tier = activeTier || filterSchema.tier || 'full';
  const curRank = TIER_RANK[tier] || 3;
  return filterSchema.fields.filter((f) => (TIER_RANK[f.tier || 'minimal'] || 1) <= curRank);
}

function buildFieldDefaultState(field) {
  switch (field.control) {
    case 'text':
      return {
        value: typeof field.defaultValue === 'string' ? field.defaultValue : '',
        op: field.defaultOp || (field.operators && field.operators[0]) || 'contains',
      };
    case 'option':
      return Array.isArray(field.defaultValue) ? [...field.defaultValue] : [];
    case 'entity':
      return Array.isArray(field.defaultValue) ? [...field.defaultValue] : [];
    case 'date-range': {
      const def = field.defaultValue && typeof field.defaultValue === 'object' ? field.defaultValue : {};
      const from = def.from || '';
      const to = def.to || '';
      return {
        basis: def.basis || field.defaultBasis || (field.bases && field.bases[0] && field.bases[0].key) || '',
        granularity: def.granularity || (field.granularities && field.granularities[0]) || 'day',
        fromOn: Boolean(def.fromOn),
        from,
        monthFrom: def.monthFrom || (from ? from.slice(0, 7) : ''),
        toOn: Boolean(def.toOn),
        to,
        monthTo: def.monthTo || (to ? to.slice(0, 7) : ''),
      };
    }
    case 'tristate':
      return field.defaultValue || 'all';
    case 'rule-toggle':
      return Boolean(field.defaultValue);
    case 'numeric': {
      const def = field.defaultValue && typeof field.defaultValue === 'object' ? field.defaultValue : {};
      return {
        field: def.field || field.defaultField || (field.fields && field.fields[0] && (field.fields[0].key || field.fields[0])) || '',
        op: def.op || field.defaultOp || (field.operators && field.operators[0]) || 'eq',
        val: def.val != null ? String(def.val) : '',
        val2: def.val2 != null ? String(def.val2) : '',
      };
    }
    default:
      return null;
  }
}

export function createDefaultFilterState(filterSchema) {
  const out = {};
  if (!filterSchema || !Array.isArray(filterSchema.fields)) return out;
  for (const field of filterSchema.fields) {
    if (field.control === 'compound-ast') continue;
    out[field.key] = buildFieldDefaultState(field);
  }
  return out;
}

function getDateRangeCellTimestamp(row, field, basisKey) {
  const basisObj = Array.isArray(field.bases)
    ? field.bases.find((b) => b.key === basisKey)
    : null;
  const tsKey = (basisObj && basisObj.timestampKey) || basisKey;
  const rawTs = row[tsKey];
  if (rawTs) return String(rawTs);
  const rawDate = row[basisKey];
  return rawDate ? `${rawDate} 12:00:00` : '';
}

function evalSchemaField(row, field, val) {
  if (val === undefined || val === null) return true;
  switch (field.control) {
    case 'text': {
      const kw = typeof val === 'string' ? val.trim() : String(val.value || '').trim();
      if (!kw) return true;
      const op = typeof val === 'object' ? (val.op || field.defaultOp || 'contains') : (field.defaultOp || 'contains');
      const targetKeys = Array.isArray(field.fields) && field.fields.length ? field.fields : [field.key];
      return targetKeys.some((k) => matchTextOp(row[k], kw, op));
    }
    case 'option': {
      const rowKey = field.field || field.key;
      return matchOptionValues(row[rowKey], Array.isArray(val) ? val : []);
    }
    case 'date-range': {
      if (!val.fromOn && !val.toOn) return true;
      const basis = val.basis || field.defaultBasis || (field.bases && field.bases[0] && field.bases[0].key) || '';
      const rowAt = getDateRangeCellTimestamp(row, field, basis);
      if (!rowAt) return false;
      const inclusive = field.inclusiveEndOfDay !== false;
      const { startBound, endBound } = resolveDateRangeBounds(val, inclusive);
      if (val.fromOn && startBound && rowAt < startBound) return false;
      if (val.toOn && endBound && rowAt > endBound) return false;
      return true;
    }
    case 'entity': {
      const ids = Array.isArray(val) ? val : [];
      if (!ids.length) return true;
      const rowKey = field.rowValueField || field.key;
      return ids.indexOf(row[rowKey]) !== -1;
    }
    case 'tristate': {
      if (!val || val === 'all') return true;
      const rowKey = field.field || field.key;
      if (typeof field.predicate === 'function') return field.predicate(row, val);
      const trueVal = field.trueValue !== undefined ? field.trueValue : true;
      const isTrue = row[rowKey] === trueVal;
      return val === 'yes' ? isTrue : !isTrue;
    }
    case 'rule-toggle': {
      if (!val) return true;
      if (typeof field.predicate === 'function') return Boolean(field.predicate(row));
      const rowKey = field.field || field.key;
      return Boolean(row[rowKey]);
    }
    case 'numeric': {
      const numKey = val.field || field.defaultField || '';
      if (!numKey) return true;
      return evalNumericComparison(row[numKey], val.op || 'eq', val.val, val.val2);
    }
    default:
      return true;
  }
}

/**
 * Evaluates all schema fields, AutoFilter column expressions, FM-23 AST, and optional custom filters.
 */
export function evaluateRowFilters(row, params = {}) {
  const {
    filterSchema,
    activeTier,
    filterState = {},
    autoFilters = {},
    columns = [],
    advFilter = null,
    advFields,
    customFilter = null,
    customFilterEvaluator = null,
    skipKeys = null,
  } = params;

  const visibleFields = getVisibleFilterFields(filterSchema, activeTier);
  const skipSet = skipKeys instanceof Set ? skipKeys : (Array.isArray(skipKeys) ? new Set(skipKeys) : null);

  for (const field of visibleFields) {
    if (field.control === 'compound-ast') continue;
    if (skipSet && skipSet.has(field.key)) continue;
    if (!evalSchemaField(row, field, filterState[field.key])) return false;
  }

  if (autoFilters && typeof autoFilters === 'object') {
    for (const [k, rawExpr] of Object.entries(autoFilters)) {
      const fv = String(rawExpr == null ? '' : rawExpr).trim();
      if (!fv) continue;
      const col = columns.find((c) => c.key === k);
      const cellVal = row[k];
      if (col && isNumericColumnType(col.type)) {
        if (!matchColumnNumericFilter(cellVal, fv)) return false;
      } else {
        if (String(cellVal == null ? '' : cellVal).toLowerCase().indexOf(fv.toLowerCase()) === -1) return false;
      }
    }
  }

  if (advFilter) {
    if (!evalFilterAst(row, advFilter, advFields || columns)) return false;
  }

  if (customFilter && typeof customFilterEvaluator === 'function') {
    if (!customFilterEvaluator(row, customFilter)) return false;
  }

  return true;
}

export function filterAndSortRows(rows = [], params = {}) {
  const { sort, columns = [] } = params;
  const filtered = rows.filter((r) => evaluateRowFilters(r, params));
  if (!sort || !sort.key) return filtered;
  const col = columns.find((c) => c.key === sort.key);
  const sdir = sort.dir === 'asc' ? 1 : -1;
  const isNum = Boolean(col && isNumericColumnType(col.type));
  return filtered.slice().sort((a, b) => {
    const va = a[sort.key];
    const vb = b[sort.key];
    if (isNum) {
      const na = toFiniteNumber(va);
      const nb = toFiniteNumber(vb);
      if (Number.isNaN(na) && Number.isNaN(nb)) return 0;
      if (Number.isNaN(na)) return 1;
      if (Number.isNaN(nb)) return -1;
      return (na - nb) * sdir;
    }
    return String(va == null ? '' : va).localeCompare(String(vb == null ? '' : vb), 'zh-CN') * sdir;
  });
}

/* ── Full-Dataset Column Aggregation ── */

export function computeColumnAggregation(rows = [], column, mode = 'NONE') {
  if (!rows.length || !column || mode === 'NONE') return null;
  if (mode === 'FORMULA' || column.aggType === 'formula') {
    if (typeof column.summaryFormula === 'function') {
      return column.summaryFormula(rows);
    }
    return null;
  }
  if (mode === 'COUNT') return rows.length;
  let sum = 0;
  let count = 0;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < rows.length; i++) {
    const n = toFiniteNumber(rows[i][column.key]);
    if (Number.isNaN(n)) continue;
    count++;
    sum += n;
    if (n < min) min = n;
    if (n > max) max = n;
  }
  if (count === 0) return null;
  if (mode === 'SUM') return sum;
  if (mode === 'AVG') return sum / count;
  if (mode === 'MIN') return min;
  if (mode === 'MAX') return max;
  return sum;
}

/* ── Active Filter Chips & Clearing ── */

function isSameDateRangeDefault(cur, def) {
  return Boolean(cur.fromOn) === Boolean(def.fromOn) &&
    Boolean(cur.toOn) === Boolean(def.toOn) &&
    (cur.basis || '') === (def.basis || '') &&
    (cur.granularity || 'day') === (def.granularity || 'day') &&
    (cur.from || '') === (def.from || '') &&
    (cur.to || '') === (def.to || '') &&
    (cur.monthFrom || '') === (def.monthFrom || '') &&
    (cur.monthTo || '') === (def.monthTo || '');
}

export function describeActiveFilters(params = {}) {
  const {
    filterSchema,
    activeTier,
    filterState = {},
    autoFilters = {},
    columns = [],
    advFilter = null,
    advFields,
    customFilter = null,
    customFilterLabel = '',
    entityCatalogs = {},
  } = params;

  const chips = [];
  const visibleFields = getVisibleFilterFields(filterSchema, activeTier);

  for (const field of visibleFields) {
    const val = filterState[field.key];
    if (val === undefined || val === null) continue;

    if (field.control === 'text') {
      const kw = typeof val === 'string' ? val.trim() : String(val.value || '').trim();
      if (kw) {
        const op = typeof val === 'object' ? (val.op || field.defaultOp || 'contains') : (field.defaultOp || 'contains');
        chips.push({
          id: field.key,
          src: '筛选栏',
          text: `${field.label}(${TEXT_OP_LABELS[op] || op}): ${kw}`,
        });
      }
    } else if (field.control === 'option' && Array.isArray(val) && val.length) {
      chips.push({
        id: field.key,
        src: '筛选栏',
        text: `${field.label}: ${val.map((v) => (v === UNDEFINED_OPTION_VALUE ? '未定义' : v)).join(' OR ')}`,
      });
    } else if (field.control === 'date-range' && (val.fromOn || val.toOn)) {
      const def = buildFieldDefaultState(field);
      if (!isSameDateRangeDefault(val, def)) {
        const basisObj = (field.bases || []).find((b) => b.key === val.basis);
        const basisLabel = basisObj ? basisObj.label : (val.basis || field.label);
        const sTxt = val.fromOn ? (val.granularity === 'month' ? val.monthFrom : val.from) : '不限';
        const eTxt = val.toOn ? (val.granularity === 'month' ? val.monthTo : val.to) : '不限';
        chips.push({
          id: field.key,
          src: '筛选栏',
          text: `${basisLabel}: ${sTxt} ~ ${eTxt}${field.inclusiveEndOfDay !== false ? ' (含当日)' : ''}`,
        });
      }
    } else if (field.control === 'entity' && Array.isArray(val) && val.length) {
      const cat = entityCatalogs[field.optionsSource || field.key] || field.options || [];
      const dispKey = field.displayField || 'name';
      const valKey = field.valueField || 'id';
      const names = val.map((id) => {
        const rec = cat.find((x) => x[valKey] === id);
        return `${rec ? (rec[dispKey] || '') : ''}[${id}]`;
      });
      chips.push({
        id: field.key,
        src: '对象ID',
        text: `${field.label}: ${names.join(' OR ')}`,
      });
    } else if (field.control === 'tristate' && val !== 'all') {
      chips.push({
        id: field.key,
        src: '三态',
        text: `${field.label}: ${val === 'yes' ? '是' : '否'}`,
      });
    } else if (field.control === 'rule-toggle' && val) {
      chips.push({
        id: field.key,
        src: '业务规则',
        text: field.label,
      });
    } else if (field.control === 'numeric') {
      const numFieldDef = (field.fields || []).find((x) => (x.key || x) === val.field);
      const numLabel = numFieldDef ? (numFieldDef.label || numFieldDef.key || numFieldDef) : (val.field || field.label);
      const op = val.op || 'eq';
      const has1 = hasNumericInput(val.val);
      const has2 = hasNumericInput(val.val2);
      if (op === 'between' && (has1 || has2)) {
        chips.push({
          id: field.key,
          src: '数值',
          text: `${numLabel}: ${has1 ? val.val : '−∞'} ~ ${has2 ? val.val2 : '+∞'}`,
        });
      } else if (op !== 'between' && has1) {
        chips.push({
          id: field.key,
          src: '数值',
          text: `${numLabel} ${NUM_OP_LABELS[op] || op} ${val.val}`,
        });
      }
    }
  }

  if (autoFilters && typeof autoFilters === 'object') {
    for (const [k, raw] of Object.entries(autoFilters)) {
      const v = String(raw == null ? '' : raw).trim();
      if (!v) continue;
      const col = columns.find((c) => c.key === k);
      chips.push({
        id: `af:${k}`,
        src: '列头过滤',
        text: `${col ? (col.customLabel || col.label) : k}: ${v}`,
      });
    }
  }

  if (advFilter) {
    chips.push({
      id: 'advFilter',
      src: 'FM-23',
      text: formatAstToText(advFilter, advFields || columns),
    });
  }

  if (customFilter && customFilterLabel) {
    chips.push({
      id: 'customFilter',
      src: '业务弹窗',
      text: customFilterLabel,
    });
  }

  return chips;
}

export function clearSingleFilter(filterSchema, filterState, autoFilters, chipId) {
  const nextFilterState = { ...(filterState || {}) };
  const nextAutoFilters = { ...(autoFilters || {}) };
  let clearAdv = false;
  let clearCustom = false;

  if (chipId === 'advFilter') {
    clearAdv = true;
  } else if (chipId === 'customFilter') {
    clearCustom = true;
  } else if (String(chipId).startsWith('af:')) {
    delete nextAutoFilters[chipId.slice(3)];
  } else if (filterSchema && Array.isArray(filterSchema.fields)) {
    const field = filterSchema.fields.find((f) => f.key === chipId);
    if (field) {
      nextFilterState[field.key] = buildFieldDefaultState(field);
    }
  }

  return {
    filterState: nextFilterState,
    autoFilters: nextAutoFilters,
    clearAdv,
    clearCustom,
  };
}
