/**
 * ai-ui-kb Vue 3 Schema-Driven ERP DataGrid Composable
 * Wraps `../../headless/erp-grid-engine.js` with reactive column persistence,
 * progressive tiers, async/sync entity providers, unified numeric/date filtering,
 * and full-dataset summary recalculation.
 */

import { computed, reactive, ref, watch, type Ref } from 'vue';
import {
  AST_OPERATORS,
  TIER_RANK,
  UNDEFINED_OPTION_VALUE,
  clearSingleFilter,
  computeColumnAggregation,
  convertDateRangeGranularity,
  createDefaultFilterState,
  describeActiveFilters,
  filterAndSortRows,
  formatAstToText,
  getVisibleFilterFields,
  isNumericColumnType,
  type ActiveFilterChip,
  type AggMode,
  type DateGranularity,
  type EntityOption,
  type ErpColumnConfig,
  type FilterAstNode,
  type FilterFieldConfig,
  type FilterSchemaConfig,
  type FilterTier,
} from '../../headless/erp-grid-engine.js';

export interface ErpGridFeatures {
  queryBar?: boolean;
  columnConfig?: boolean;
  autoFilter?: boolean;
  advancedFilter?: boolean;
  summary?: boolean;
  pagination?: boolean;
  selection?: boolean;
  rowNumber?: boolean;
}

export type EntityProvider =
  | EntityOption[]
  | ((query: string) => Promise<EntityOption[]> | EntityOption[]);

export interface UseErpDataGridOptions<TRow extends Record<string, any> = Record<string, any>> {
  tableKey: Ref<string>;
  columns: Ref<ErpColumnConfig<TRow>[]>;
  data: Ref<TRow[]>;
  filterSchema: Ref<FilterSchemaConfig>;
  externalFilters?: Ref<Record<string, any> | undefined>;
  entityProviders?: Ref<Record<string, EntityProvider> | undefined>;
  customFilterEvaluator?: Ref<((row: TRow, customFilter: Record<string, any>) => boolean) | undefined>;
  defaultSort?: Ref<{ key: string; dir: 'asc' | 'desc' } | undefined>;
  defaultAggs?: Ref<Record<string, AggMode> | undefined>;
  pageSize?: Ref<number | undefined>;
  onFiltersUpdate?: (nextFilters: Record<string, any>) => void;
  onQueryEmit?: (payload: {
    tableKey: string;
    tier: FilterTier;
    filters: Record<string, any>;
    autoFilters: Record<string, string>;
    advFilter: FilterAstNode | null;
    customFilter: Record<string, any> | null;
    filteredCount: number;
  }) => void;
}

function getLayoutStorageKey(tableKey: string): string {
  return `ai-ui-kb:erp-grid:layout:${tableKey}`;
}

function loadLayout<TRow>(tableKey: string, defaults: ErpColumnConfig<TRow>[]): ErpColumnConfig<TRow>[] {
  const clone = defaults.map((c) => ({ ...c }));
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(getLayoutStorageKey(tableKey)) : null;
    if (!raw) return clone;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.columns)) return clone;
    const map = new Map<string, ErpColumnConfig<TRow>>();
    for (const c of defaults) map.set(c.key, c);
    const out: ErpColumnConfig<TRow>[] = [];
    for (const s of saved.columns) {
      const base = map.get(s.key);
      if (base) {
        out.push({
          ...base,
          width: Math.max(70, Math.min(360, Number(s.width) || base.width)),
          visible: s.visible !== false,
          pinned: s.pinned === 'left' || s.pinned === 'right' ? s.pinned : false,
          customLabel: typeof s.customLabel === 'string' ? s.customLabel : '',
          format: s.format || base.format,
          printable: s.printable !== false,
        });
        map.delete(s.key);
      }
    }
    for (const rest of map.values()) out.push({ ...rest });
    return out;
  } catch {
    return clone;
  }
}

function saveLayout<TRow>(tableKey: string, cols: ErpColumnConfig<TRow>[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      getLayoutStorageKey(tableKey),
      JSON.stringify({
        columns: cols.map((c) => ({
          key: c.key,
          width: c.width,
          visible: c.visible !== false,
          pinned: c.pinned || false,
          customLabel: c.customLabel || '',
          format: c.format || '',
          printable: c.printable !== false,
        })),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function useErpDataGrid<TRow extends Record<string, any> = Record<string, any>>(
  options: UseErpDataGridOptions<TRow>
) {
  const activeTier = ref<FilterTier>(options.filterSchema.value?.tier || 'full');
  const filterState = ref<Record<string, any>>(createDefaultFilterState(options.filterSchema.value));
  const autoFilters = reactive<Record<string, string>>({});
  const advFilter = ref<FilterAstNode | null>(null);
  const customFilter = ref<Record<string, any> | null>(null);
  const customFilterLabel = ref<string>('');
  const localColumns = ref<ErpColumnConfig<TRow>[]>(
    loadLayout(options.tableKey.value, options.columns.value)
  );
  const sortState = ref<{ key: string; dir: 'asc' | 'desc' } | null>(
    options.defaultSort?.value ? { ...options.defaultSort.value } : null
  );
  const aggModes = ref<Record<string, AggMode>>({ ...(options.defaultAggs?.value || {}) });
  const page = ref(1);
  const resolvedCatalogs = reactive<Record<string, EntityOption[]>>({});

  function syncResolvedCatalogs(query = ''): void {
    const providers = options.entityProviders?.value || {};
    for (const [key, provider] of Object.entries(providers)) {
      if (Array.isArray(provider)) {
        resolvedCatalogs[key] = provider;
      } else if (typeof provider === 'function') {
        const res = provider(query);
        if (res && typeof (res as Promise<EntityOption[]>).then === 'function') {
          (res as Promise<EntityOption[]>).then((items) => {
            if (Array.isArray(items)) resolvedCatalogs[key] = items;
          });
        } else if (Array.isArray(res)) {
          resolvedCatalogs[key] = res;
        }
      }
    }
  }

  function resetAllFilters(): void {
    filterState.value = createDefaultFilterState(options.filterSchema.value);
    for (const k of Object.keys(autoFilters)) delete autoFilters[k];
    advFilter.value = null;
    customFilter.value = null;
    customFilterLabel.value = '';
    page.value = 1;
    emitFilterUpdates();
  }

  function emitFilterUpdates(): void {
    const snapshot = JSON.parse(JSON.stringify(filterState.value));
    options.onFiltersUpdate?.(snapshot);
    options.onQueryEmit?.({
      tableKey: options.tableKey.value,
      tier: activeTier.value,
      filters: snapshot,
      autoFilters: { ...autoFilters },
      advFilter: advFilter.value,
      customFilter: customFilter.value,
      filteredCount: filteredRows.value.length,
    });
  }

  watch(
    () => [options.tableKey.value, options.filterSchema.value] as const,
    ([nextKey, nextSchema], prev) => {
      const keyChanged = !prev || prev[0] !== nextKey;
      activeTier.value = nextSchema?.tier || 'full';
      if (keyChanged) {
        localColumns.value = loadLayout(nextKey, options.columns.value);
        sortState.value = options.defaultSort?.value ? { ...options.defaultSort.value } : null;
        aggModes.value = { ...(options.defaultAggs?.value || {}) };
        for (const k of Object.keys(autoFilters)) delete autoFilters[k];
        advFilter.value = null;
        customFilter.value = null;
        customFilterLabel.value = '';
        page.value = 1;
      }
      filterState.value = createDefaultFilterState(nextSchema);
      syncResolvedCatalogs('');
    },
    { immediate: true }
  );

  watch(
    () => options.columns.value,
    (nextCols) => {
      localColumns.value = loadLayout(options.tableKey.value, nextCols);
    }
  );

  watch(
    () => options.entityProviders?.value,
    () => syncResolvedCatalogs(''),
    { immediate: true }
  );

  watch(
    () => options.externalFilters?.value,
    (nextExt) => {
      if (!nextExt || typeof nextExt !== 'object') return;
      const merged = { ...filterState.value };
      let changed = false;
      for (const [k, v] of Object.entries(nextExt)) {
        if (JSON.stringify(merged[k]) !== JSON.stringify(v)) {
          merged[k] = JSON.parse(JSON.stringify(v));
          changed = true;
        }
      }
      if (changed) filterState.value = merged;
    },
    { deep: true }
  );

  const visibleFilterFields = computed<FilterFieldConfig[]>(() =>
    getVisibleFilterFields(options.filterSchema.value, activeTier.value)
  );

  const visibleColumns = computed<ErpColumnConfig<TRow>[]>(() => {
    const left: ErpColumnConfig<TRow>[] = [];
    const mid: ErpColumnConfig<TRow>[] = [];
    const right: ErpColumnConfig<TRow>[] = [];
    for (const c of localColumns.value) {
      if (c.visible === false) continue;
      if (c.pinned === 'left') left.push(c);
      else if (c.pinned === 'right') right.push(c);
      else mid.push(c);
    }
    return [...left, ...mid, ...right];
  });

  const filteredRows = computed<TRow[]>(() =>
    filterAndSortRows(options.data.value || [], {
      filterSchema: options.filterSchema.value,
      activeTier: activeTier.value,
      filterState: filterState.value,
      autoFilters,
      columns: localColumns.value,
      advFilter: advFilter.value,
      advFields: localColumns.value,
      customFilter: customFilter.value,
      customFilterEvaluator: options.customFilterEvaluator?.value ?? null,
      sort: sortState.value,
    })
  );

  const effectivePageSize = computed(() => Math.max(1, options.pageSize?.value || 15));
  const totalPages = computed(() =>
    Math.max(1, Math.ceil(filteredRows.value.length / effectivePageSize.value))
  );

  const pagedRows = computed<TRow[]>(() => {
    const curPage = Math.min(page.value, totalPages.value);
    const start = (curPage - 1) * effectivePageSize.value;
    return filteredRows.value.slice(start, start + effectivePageSize.value);
  });

  const activeChips = computed<ActiveFilterChip[]>(() =>
    describeActiveFilters({
      filterSchema: options.filterSchema.value,
      activeTier: activeTier.value,
      filterState: filterState.value,
      autoFilters,
      columns: localColumns.value,
      advFilter: advFilter.value,
      advFields: localColumns.value,
      customFilter: customFilter.value,
      customFilterLabel: customFilterLabel.value,
      entityCatalogs: resolvedCatalogs,
    })
  );

  const summaryValues = computed<Record<string, number | null>>(() => {
    const res: Record<string, number | null> = {};
    for (const col of visibleColumns.value) {
      const mode: AggMode =
        col.aggType === 'formula'
          ? 'FORMULA'
          : aggModes.value[col.key] || (isNumericColumnType(col.type) ? 'SUM' : 'NONE');
      if (mode === 'NONE') continue;
      res[col.key] = computeColumnAggregation(filteredRows.value, col, mode);
    }
    return res;
  });

  function setFilterTier(tier: FilterTier): void {
    activeTier.value = tier;
    page.value = 1;
    emitFilterUpdates();
  }

  function setDateGranularity(fieldKey: string, gran: DateGranularity): void {
    const cur = filterState.value[fieldKey];
    if (!cur) return;
    filterState.value = {
      ...filterState.value,
      [fieldKey]: convertDateRangeGranularity(cur, gran),
    };
    page.value = 1;
    emitFilterUpdates();
  }

  function toggleOptionValue(fieldKey: string, val: string, mode: 'single' | 'multi' = 'multi'): void {
    const cur: string[] = Array.isArray(filterState.value[fieldKey]) ? [...filterState.value[fieldKey]] : [];
    let next: string[];
    if (val === '__ALL__') {
      next = [];
    } else if (mode === 'single') {
      next = cur[0] === val ? [] : [val];
    } else {
      const idx = cur.indexOf(val);
      if (idx === -1) cur.push(val);
      else cur.splice(idx, 1);
      next = cur;
    }
    filterState.value = { ...filterState.value, [fieldKey]: next };
    page.value = 1;
    emitFilterUpdates();
  }

  function toggleEntityId(fieldKey: string, id: string, mode: 'single' | 'multi' = 'multi'): void {
    const cur: string[] = Array.isArray(filterState.value[fieldKey]) ? [...filterState.value[fieldKey]] : [];
    let next: string[];
    if (mode === 'single') {
      next = cur[0] === id ? [] : [id];
    } else {
      const idx = cur.indexOf(id);
      if (idx === -1) cur.push(id);
      else cur.splice(idx, 1);
      next = cur;
    }
    filterState.value = { ...filterState.value, [fieldKey]: next };
    page.value = 1;
    emitFilterUpdates();
  }

  function clearChip(chipId: string): void {
    const cleared = clearSingleFilter(options.filterSchema.value, filterState.value, autoFilters, chipId);
    filterState.value = cleared.filterState;
    for (const k of Object.keys(autoFilters)) delete autoFilters[k];
    Object.assign(autoFilters, cleared.autoFilters);
    if (cleared.clearAdv) advFilter.value = null;
    if (cleared.clearCustom) {
      customFilter.value = null;
      customFilterLabel.value = '';
    }
    page.value = 1;
    emitFilterUpdates();
  }

  function toggleSort(colKey: string): void {
    const col = localColumns.value.find((c) => c.key === colKey);
    if (!col || col.sortable === false) return;
    if (!sortState.value || sortState.value.key !== colKey) {
      sortState.value = { key: colKey, dir: 'asc' };
    } else if (sortState.value.dir === 'asc') {
      sortState.value = { key: colKey, dir: 'desc' };
    } else {
      sortState.value = null;
    }
  }

  function toggleColumnVisible(colKey: string): void {
    const visibleCount = localColumns.value.filter((c) => c.visible !== false).length;
    const col = localColumns.value.find((c) => c.key === colKey);
    if (!col) return;
    if (col.visible !== false && visibleCount <= 2) return;
    col.visible = col.visible === false;
    saveLayout(options.tableKey.value, localColumns.value);
  }

  function toggleColumnPin(colKey: string, side: 'left' | 'right'): void {
    const col = localColumns.value.find((c) => c.key === colKey);
    if (!col) return;
    col.pinned = col.pinned === side ? false : side;
    saveLayout(options.tableKey.value, localColumns.value);
  }

  function resetColumns(): void {
    localColumns.value = options.columns.value.map((c) => ({ ...c }));
    saveLayout(options.tableKey.value, localColumns.value);
  }

  function getEntityCatalog(field: FilterFieldConfig): EntityOption[] {
    if (field.control !== 'entity') return [];
    const src = field.optionsSource || field.key;
    return resolvedCatalogs[src] || field.options || [];
  }

  function applyCustomModalResult(payload: { filter: Record<string, any> | null; label?: string }): void {
    customFilter.value = payload.filter;
    customFilterLabel.value = payload.label || (payload.filter ? '自定义复合条件' : '');
    page.value = 1;
    emitFilterUpdates();
  }

  return {
    AST_OPERATORS,
    TIER_RANK,
    UNDEFINED_OPTION_VALUE,
    activeTier,
    filterState,
    autoFilters,
    advFilter,
    customFilter,
    localColumns,
    visibleColumns,
    visibleFilterFields,
    filteredRows,
    pagedRows,
    totalPages,
    page,
    sortState,
    aggModes,
    summaryValues,
    activeChips,
    resolvedCatalogs,
    setFilterTier,
    setDateGranularity,
    toggleOptionValue,
    toggleEntityId,
    clearChip,
    resetAllFilters,
    toggleSort,
    toggleColumnVisible,
    toggleColumnPin,
    resetColumns,
    getEntityCatalog,
    applyCustomModalResult,
    emitFilterUpdates,
    formatAstToText,
    syncResolvedCatalogs,
  };
}
