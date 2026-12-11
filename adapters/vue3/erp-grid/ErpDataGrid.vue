<script setup lang="ts">
import { computed, ref, toRef } from 'vue';
import {
  isNumericColumnType,
  type AggMode,
  type EntityFilterField,
  type ErpColumnConfig,
  type FilterAstNode,
  type FilterFieldConfig,
  type FilterSchemaConfig,
  type FilterTier,
  type OptionFilterField,
} from '../../headless/erp-grid-engine.js';
import {
  useErpDataGrid,
  type EntityProvider,
  type ErpGridFeatures,
} from './useErpDataGrid';

interface Props {
  tableKey: string;
  title?: string;
  code?: string;
  columns: ErpColumnConfig<Record<string, any>>[];
  data: Record<string, any>[];
  filterSchema: FilterSchemaConfig;
  filters?: Record<string, any>;
  entityProviders?: Record<string, EntityProvider>;
  customFilterEvaluator?: (row: Record<string, any>, customFilter: Record<string, any>) => boolean;
  features?: ErpGridFeatures;
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  defaultAggs?: Record<string, AggMode>;
  rowKey?: string;
  pageSize?: number;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'ERP 数据工作台',
  code: 'ERP-GRID',
  rowKey: 'id',
  pageSize: 15,
  features: () => ({
    queryBar: true,
    columnConfig: true,
    autoFilter: true,
    advancedFilter: true,
    summary: true,
    pagination: true,
    selection: false,
    rowNumber: true,
  }),
});

const emit = defineEmits<{
  (e: 'update:filters', value: Record<string, any>): void;
  (e: 'filter-change', payload: {
    tableKey: string;
    tier: FilterTier;
    filters: Record<string, any>;
    autoFilters: Record<string, string>;
    advFilter: FilterAstNode | null;
    customFilter: Record<string, any> | null;
    filteredCount: number;
  }): void;
  (e: 'row-click', row: Record<string, any>): void;
  (e: 'selection-change', selectedKeys: Array<string | number>): void;
}>();

const grid = useErpDataGrid({
  tableKey: toRef(props, 'tableKey'),
  columns: toRef(props, 'columns'),
  data: toRef(props, 'data'),
  filterSchema: toRef(props, 'filterSchema'),
  externalFilters: toRef(props, 'filters'),
  entityProviders: toRef(props, 'entityProviders'),
  customFilterEvaluator: toRef(props, 'customFilterEvaluator'),
  defaultSort: toRef(props, 'defaultSort'),
  defaultAggs: toRef(props, 'defaultAggs'),
  pageSize: toRef(props, 'pageSize'),
  onFiltersUpdate: (val) => emit('update:filters', val),
  onQueryEmit: (payload) => emit('filter-change', payload),
});

const showAutoFilterRow = ref(true);
const showColChooser = ref(false);
const activeOptionFieldKey = ref<string | null>(null);
const optionSearch = ref('');
const optionModes = ref<Record<string, 'single' | 'multi'>>({});
const activeEntityFieldKey = ref<string | null>(null);
const entitySearch = ref('');
const entityModes = ref<Record<string, 'single' | 'multi'>>({});
const showCustomModal = ref(false);
const showAdvModal = ref(false);
const selectedRowKeys = ref<Set<string | number>>(new Set());

const advDraft = ref<FilterAstNode>({
  id: 'root',
  kind: 'group',
  logic: 'AND',
  children: [],
});

const activeOptionField = computed<OptionFilterField | null>(() => {
  if (!activeOptionFieldKey.value) return null;
  const found = grid.visibleFilterFields.value.find(
    (f) => f.key === activeOptionFieldKey.value && f.control === 'option'
  );
  return (found as OptionFilterField) || null;
});

const activeEntityField = computed<EntityFilterField | null>(() => {
  if (!activeEntityFieldKey.value) return null;
  const found = grid.visibleFilterFields.value.find(
    (f) => f.key === activeEntityFieldKey.value && f.control === 'entity'
  );
  return (found as EntityFilterField) || null;
});

const hasCompoundAstField = computed(() =>
  grid.visibleFilterFields.value.some((f) => f.control === 'compound-ast')
);

const compoundAstField = computed(() =>
  grid.visibleFilterFields.value.find((f) => f.control === 'compound-ast')
);

function getOptionChoices(field: OptionFilterField): string[] {
  if (Array.isArray(field.options) && field.options.length) return field.options;
  const rowKey = field.field || field.key;
  const seen = new Set<string>();
  for (const r of props.data) {
    const v = String(r[rowKey] == null ? '' : r[rowKey]).trim();
    if (v) seen.add(v);
  }
  return Array.from(seen);
}

function getOptionTriggerText(field: OptionFilterField): string {
  const vals: string[] = Array.isArray(grid.filterState.value[field.key])
    ? grid.filterState.value[field.key]
    : [];
  if (!vals.length) return field.allLabel || `全部${field.label}`;
  const labels = vals.map((v) => (v === grid.UNDEFINED_OPTION_VALUE ? '未定义' : v));
  return labels.length <= 2 ? labels.join(' / ') : `${labels[0]} 等 ${labels.length} 项`;
}

function getEntityTriggerText(field: EntityFilterField): string {
  const ids: string[] = Array.isArray(grid.filterState.value[field.key])
    ? grid.filterState.value[field.key]
    : [];
  if (!ids.length) return field.allLabel || `全部${field.label}`;
  const cat = grid.getEntityCatalog(field);
  const valKey = field.valueField || 'id';
  const dispKey = field.displayField || 'name';
  if (ids.length === 1) {
    const rec = cat.find((x) => x[valKey] === ids[0]);
    return `${rec ? (rec[dispKey] || '') : ''} (${ids[0]})`;
  }
  return `已选 ${ids.length} 个 ID`;
}

function getEntityColumns(field: EntityFilterField): Array<{ key: string; label: string }> {
  if (!Array.isArray(field.columns) || !field.columns.length) {
    return [
      { key: field.displayField || 'name', label: '名称' },
      { key: field.valueField || 'id', label: 'ID' },
    ];
  }
  return field.columns.map((c) => (typeof c === 'string' ? { key: c, label: c } : c));
}

function openOptionPopover(fieldKey: string): void {
  activeEntityFieldKey.value = null;
  showColChooser.value = false;
  if (activeOptionFieldKey.value === fieldKey) {
    activeOptionFieldKey.value = null;
    return;
  }
  optionSearch.value = '';
  activeOptionFieldKey.value = fieldKey;
}

function openEntityPopover(fieldKey: string): void {
  activeOptionFieldKey.value = null;
  showColChooser.value = false;
  if (activeEntityFieldKey.value === fieldKey) {
    activeEntityFieldKey.value = null;
    return;
  }
  entitySearch.value = '';
  activeEntityFieldKey.value = fieldKey;
  grid.syncResolvedCatalogs('');
}

function openAdvModal(): void {
  if (grid.advFilter.value) {
    advDraft.value = JSON.parse(JSON.stringify(grid.advFilter.value));
  } else {
    const firstCol = grid.localColumns.value[0]?.key || '';
    advDraft.value = {
      id: 'grp_root',
      kind: 'group',
      logic: 'AND',
      children: firstCol
        ? [{ id: 'c_1', kind: 'cond', field: firstCol, op: 'contains', val: '', val2: '' }]
        : [],
    };
  }
  showAdvModal.value = true;
}

function addAdvCond(): void {
  if (advDraft.value.kind !== 'group') return;
  const firstCol = grid.localColumns.value[0]?.key || '';
  advDraft.value.children.push({
    id: `c_${Date.now()}_${advDraft.value.children.length}`,
    kind: 'cond',
    field: firstCol,
    op: 'contains',
    val: '',
    val2: '',
  });
}

function removeAdvCond(idx: number): void {
  if (advDraft.value.kind !== 'group') return;
  advDraft.value.children.splice(idx, 1);
}

function applyAdvModal(): void {
  if (advDraft.value.kind === 'group' && advDraft.value.children.length > 0) {
    grid.advFilter.value = JSON.parse(JSON.stringify(advDraft.value));
  } else {
    grid.advFilter.value = null;
  }
  showAdvModal.value = false;
  grid.page.value = 1;
  grid.emitFilterUpdates();
}

function formatCellValue(col: ErpColumnConfig, val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  const fmt = col.format || (col.type === 'currency' ? 'c2' : col.type === 'percent' ? 'p1' : col.type === 'number' ? 'n0' : '');
  if (col.type === 'percent' || fmt === 'p1') return `${(Number(val) || 0).toFixed(1)}%`;
  if (col.type === 'currency' || col.type === 'number') {
    const n = Number(val);
    if (!Number.isFinite(n)) return '';
    if (fmt === 'n0') return Math.round(n).toLocaleString('zh-CN');
    if (fmt === 'n2') return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (fmt === 'n4') return n.toLocaleString('zh-CN', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    if (fmt === 'c2') return `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return n.toLocaleString('zh-CN');
  }
  return String(val);
}

function toggleRowSelect(row: Record<string, any>): void {
  const rk = row[props.rowKey];
  const next = new Set(selectedRowKeys.value);
  if (next.has(rk)) next.delete(rk);
  else next.add(rk);
  selectedRowKeys.value = next;
  emit('selection-change', Array.from(next));
}

function updateTextField(fieldKey: string, patch: { value?: string; op?: string }): void {
  const cur = grid.filterState.value[fieldKey] || { value: '', op: 'contains' };
  grid.filterState.value = {
    ...grid.filterState.value,
    [fieldKey]: { ...cur, ...patch },
  };
  grid.page.value = 1;
  grid.emitFilterUpdates();
}

function updateDateField(fieldKey: string, patch: Record<string, any>): void {
  const cur = grid.filterState.value[fieldKey] || {};
  grid.filterState.value = {
    ...grid.filterState.value,
    [fieldKey]: { ...cur, ...patch },
  };
  grid.page.value = 1;
  grid.emitFilterUpdates();
}

function updateNumericField(fieldKey: string, patch: Record<string, any>): void {
  const cur = grid.filterState.value[fieldKey] || {};
  grid.filterState.value = {
    ...grid.filterState.value,
    [fieldKey]: { ...cur, ...patch },
  };
  grid.page.value = 1;
  grid.emitFilterUpdates();
}

function updateScalarField(fieldKey: string, val: unknown): void {
  grid.filterState.value = {
    ...grid.filterState.value,
    [fieldKey]: val,
  };
  grid.page.value = 1;
  grid.emitFilterUpdates();
}

function handleCustomModalConfirm(payload: Record<string, any>, label?: string): void {
  grid.applyCustomModalResult({ filter: payload, label });
  showCustomModal.value = false;
}

function handleCustomModalCancel(): void {
  showCustomModal.value = false;
}

const OP_LABELS: Record<string, string> = {
  contains: '包含',
  eq: '=',
  starts_with: '前缀',
  ends_with: '后缀',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  between: '区间',
};
</script>

<template>
  <section class="erp-grid-shell" :aria-label="title">
    <!-- Workbench Header -->
    <header class="erp-grid-head">
      <div class="erp-head-title-wrap">
        <h2 class="erp-head-title">{{ title }}</h2>
        <span class="erp-head-code">{{ code }}</span>
        <span class="erp-head-stat">{{ grid.filteredRows.value.length }} / {{ data.length }} 条</span>
      </div>
      <div class="erp-head-tools">
        <div class="erp-seg" role="tablist" aria-label="筛选档位">
          <button
            v-for="tier in (['minimal', 'standard', 'full'] as FilterTier[])"
            :key="tier"
            type="button"
            class="erp-seg-btn"
            :class="{ 'is-active': grid.activeTier.value === tier }"
            @click="grid.setFilterTier(tier)"
          >
            {{ tier === 'minimal' ? '最简档' : tier === 'standard' ? '常用档' : '完整档' }}
          </button>
        </div>
        <button
          v-if="features.autoFilter !== false"
          type="button"
          class="erp-btn"
          :class="{ 'is-active': showAutoFilterRow }"
          @click="showAutoFilterRow = !showAutoFilterRow"
        >
          行内过滤
        </button>
        <button
          v-if="features.columnConfig !== false"
          type="button"
          class="erp-btn"
          :class="{ 'is-active': showColChooser }"
          @click="showColChooser = !showColChooser"
        >
          列配置
        </button>
        <slot name="toolbar-extra" />
      </div>
    </header>

    <!-- Schema-Driven Progressive Filter Bar -->
    <form v-if="features.queryBar !== false" class="erp-query-bar" @submit.prevent="grid.emitFilterUpdates()">
      <template v-for="field in grid.visibleFilterFields.value" :key="field.key">
        <!-- Text Cross-Field Search -->
        <div v-if="field.control === 'text'" class="erp-flt-field erp-flt-wide">
          <label class="erp-flt-label">{{ field.label }}</label>
          <div class="erp-flt-combo">
            <select
              class="erp-select"
              :value="grid.filterState.value[field.key]?.op || 'contains'"
              @change="updateTextField(field.key, { op: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="op in (field.operators || ['contains', 'eq', 'starts_with', 'ends_with'])" :key="op" :value="op">
                {{ OP_LABELS[op] || op }}
              </option>
            </select>
            <input
              type="text"
              class="erp-input"
              :value="grid.filterState.value[field.key]?.value || ''"
              :placeholder="field.placeholder || '输入关键词...'"
              @input="updateTextField(field.key, { value: ($event.target as HTMLInputElement).value })"
            />
          </div>
        </div>

        <!-- Option Filter (Single / Multi OR + Search + Undefined) -->
        <div v-else-if="field.control === 'option'" class="erp-flt-field">
          <span class="erp-flt-label">{{ field.label }}</span>
          <button
            type="button"
            class="erp-trigger"
            :class="{ 'has-val': (grid.filterState.value[field.key] || []).length > 0 }"
            @click="openOptionPopover(field.key)"
          >
            {{ getOptionTriggerText(field) }}
          </button>
        </div>

        <!-- Date Range + Basis + Day/Month Granularity -->
        <div v-else-if="field.control === 'date-range'" class="erp-flt-field">
          <span class="erp-flt-label">{{ field.label }}</span>
          <div class="erp-date-pair">
            <select
              v-if="field.bases && field.bases.length > 1"
              class="erp-select"
              :value="grid.filterState.value[field.key]?.basis"
              @change="updateDateField(field.key, { basis: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="b in field.bases" :key="b.key" :value="b.key">{{ b.label }}</option>
            </select>
            <div class="erp-seg">
              <button
                type="button"
                class="erp-seg-btn"
                :class="{ 'is-active': grid.filterState.value[field.key]?.granularity !== 'month' }"
                @click="grid.setDateGranularity(field.key, 'day')"
              >
                按日
              </button>
              <button
                type="button"
                class="erp-seg-btn"
                :class="{ 'is-active': grid.filterState.value[field.key]?.granularity === 'month' }"
                @click="grid.setDateGranularity(field.key, 'month')"
              >
                按月
              </button>
            </div>
            <label class="erp-date-end">
              <input
                type="checkbox"
                :checked="Boolean(grid.filterState.value[field.key]?.fromOn)"
                @change="updateDateField(field.key, { fromOn: ($event.target as HTMLInputElement).checked })"
              />
              <input
                v-if="grid.filterState.value[field.key]?.granularity === 'month'"
                type="month"
                class="erp-date-input"
                :disabled="!grid.filterState.value[field.key]?.fromOn"
                :value="grid.filterState.value[field.key]?.monthFrom || ''"
                @change="updateDateField(field.key, { monthFrom: ($event.target as HTMLInputElement).value })"
              />
              <input
                v-else
                type="date"
                class="erp-date-input"
                :disabled="!grid.filterState.value[field.key]?.fromOn"
                :value="grid.filterState.value[field.key]?.from || ''"
                @change="updateDateField(field.key, { from: ($event.target as HTMLInputElement).value })"
              />
            </label>
            <span class="erp-muted">至</span>
            <label class="erp-date-end">
              <input
                type="checkbox"
                :checked="Boolean(grid.filterState.value[field.key]?.toOn)"
                @change="updateDateField(field.key, { toOn: ($event.target as HTMLInputElement).checked })"
              />
              <input
                v-if="grid.filterState.value[field.key]?.granularity === 'month'"
                type="month"
                class="erp-date-input"
                :disabled="!grid.filterState.value[field.key]?.toOn"
                :value="grid.filterState.value[field.key]?.monthTo || ''"
                @change="updateDateField(field.key, { monthTo: ($event.target as HTMLInputElement).value })"
              />
              <input
                v-else
                type="date"
                class="erp-date-input"
                :disabled="!grid.filterState.value[field.key]?.toOn"
                :value="grid.filterState.value[field.key]?.to || ''"
                @change="updateDateField(field.key, { to: ($event.target as HTMLInputElement).value })"
              />
            </label>
          </div>
        </div>

        <!-- Multi-Column Entity Picker -->
        <div v-else-if="field.control === 'entity'" class="erp-flt-field">
          <span class="erp-flt-label">{{ field.label }}</span>
          <button
            type="button"
            class="erp-trigger"
            :class="{ 'has-val': (grid.filterState.value[field.key] || []).length > 0 }"
            @click="openEntityPopover(field.key)"
          >
            {{ getEntityTriggerText(field) }}
          </button>
        </div>

        <!-- Tri-State Toggle -->
        <div v-else-if="field.control === 'tristate'" class="erp-flt-field">
          <span class="erp-flt-label">{{ field.label }}</span>
          <div class="erp-seg">
            <button
              v-for="opt in (field.options || ['all', 'yes', 'no'])"
              :key="opt"
              type="button"
              class="erp-seg-btn"
              :class="{ 'is-active': grid.filterState.value[field.key] === opt }"
              @click="updateScalarField(field.key, opt)"
            >
              {{ (field.labels && field.labels[opt]) || (opt === 'all' ? '全部' : opt === 'yes' ? '是' : '否') }}
            </button>
          </div>
        </div>

        <!-- Named One-Way Business Rule Toggle -->
        <label v-else-if="field.control === 'rule-toggle'" class="erp-check-wrap">
          <input
            type="checkbox"
            :checked="Boolean(grid.filterState.value[field.key])"
            @change="updateScalarField(field.key, ($event.target as HTMLInputElement).checked)"
          />
          <span>{{ field.label }}</span>
        </label>

        <!-- Numeric Comparison (0 is valid!) -->
        <div v-else-if="field.control === 'numeric'" class="erp-flt-field">
          <span class="erp-flt-label">{{ field.label }}</span>
          <div class="erp-flt-combo">
            <select
              class="erp-select"
              :value="grid.filterState.value[field.key]?.field"
              @change="updateNumericField(field.key, { field: ($event.target as HTMLSelectElement).value })"
            >
              <option
                v-for="nf in field.fields"
                :key="typeof nf === 'string' ? nf : nf.key"
                :value="typeof nf === 'string' ? nf : nf.key"
              >
                {{ typeof nf === 'string' ? nf : nf.label }}
              </option>
            </select>
            <select
              class="erp-select"
              :value="grid.filterState.value[field.key]?.op || 'eq'"
              @change="updateNumericField(field.key, { op: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="op in (field.operators || ['eq', 'gt', 'gte', 'lt', 'lte', 'between'])" :key="op" :value="op">
                {{ OP_LABELS[op] || op }}
              </option>
            </select>
            <input
              type="number"
              step="any"
              class="erp-input erp-num-input"
              placeholder="如 0"
              :value="grid.filterState.value[field.key]?.val ?? ''"
              @input="updateNumericField(field.key, { val: ($event.target as HTMLInputElement).value })"
            />
            <input
              v-if="grid.filterState.value[field.key]?.op === 'between'"
              type="number"
              step="any"
              class="erp-input erp-num-input"
              placeholder="上限"
              :value="grid.filterState.value[field.key]?.val2 ?? ''"
              @input="updateNumericField(field.key, { val2: ($event.target as HTMLInputElement).value })"
            />
          </div>
        </div>
      </template>

      <div class="erp-q-actions">
        <button
          v-if="hasCompoundAstField && features.advancedFilter !== false"
          type="button"
          class="erp-btn"
          :class="{ 'is-active': Boolean(grid.advFilter.value) }"
          @click="openAdvModal()"
        >
          高级筛选
        </button>
        <button
          v-if="compoundAstField && $slots['custom-filter-modal']"
          type="button"
          class="erp-btn"
          :class="{ 'is-active': Boolean(grid.customFilter.value) }"
          @click="showCustomModal = true"
        >
          业务弹窗
        </button>
        <button type="submit" class="erp-btn erp-btn-primary">查询</button>
        <button type="button" class="erp-btn" @click="grid.resetAllFilters()">清除</button>
      </div>
    </form>

    <!-- Option Popover -->
    <div v-if="activeOptionField" class="erp-popover-panel">
      <div class="erp-pop-head">
        <strong>{{ activeOptionField.label }}</strong>
        <div class="erp-seg">
          <button
            type="button"
            class="erp-seg-btn"
            :class="{ 'is-active': (optionModes[activeOptionField.key] || activeOptionField.mode || 'multi') === 'multi' }"
            @click="optionModes[activeOptionField.key] = 'multi'"
          >
            多选 OR
          </button>
          <button
            type="button"
            class="erp-seg-btn"
            :class="{ 'is-active': (optionModes[activeOptionField.key] || activeOptionField.mode || 'multi') === 'single' }"
            @click="optionModes[activeOptionField.key] = 'single'"
          >
            单选
          </button>
        </div>
        <input v-if="activeOptionField.searchable !== false" v-model="optionSearch" type="text" class="erp-input" placeholder="搜索选项..." />
        <button type="button" class="erp-btn" @click="activeOptionFieldKey = null">完成</button>
      </div>
      <div class="erp-opt-grid">
        <label class="erp-opt-item">
          <input
            type="checkbox"
            :checked="(grid.filterState.value[activeOptionField.key] || []).length === 0"
            @change="grid.toggleOptionValue(activeOptionField.key, '__ALL__')"
          />
          <span>全部（不限）</span>
        </label>
        <label v-if="activeOptionField.allowUndefined !== false" class="erp-opt-item">
          <input
            type="checkbox"
            :checked="(grid.filterState.value[activeOptionField.key] || []).includes(grid.UNDEFINED_OPTION_VALUE)"
            @change="grid.toggleOptionValue(activeOptionField.key, grid.UNDEFINED_OPTION_VALUE, optionModes[activeOptionField.key] || activeOptionField.mode || 'multi')"
          />
          <span>未定义（空值）</span>
        </label>
        <label
          v-for="opt in getOptionChoices(activeOptionField).filter((o) => !optionSearch || o.toLowerCase().includes(optionSearch.toLowerCase()))"
          :key="opt"
          class="erp-opt-item"
        >
          <input
            type="checkbox"
            :checked="(grid.filterState.value[activeOptionField.key] || []).includes(opt)"
            @change="grid.toggleOptionValue(activeOptionField.key, opt, optionModes[activeOptionField.key] || activeOptionField.mode || 'multi')"
          />
          <span>{{ opt }}</span>
        </label>
      </div>
    </div>

    <!-- Multi-Column Entity Picker Popover -->
    <div v-if="activeEntityField" class="erp-popover-panel">
      <div class="erp-pop-head">
        <strong>{{ activeEntityField.label }}（按稳定 ID 选择）</strong>
        <div class="erp-seg">
          <button
            type="button"
            class="erp-seg-btn"
            :class="{ 'is-active': (entityModes[activeEntityField.key] || activeEntityField.mode || 'multi') === 'multi' }"
            @click="entityModes[activeEntityField.key] = 'multi'"
          >
            多选
          </button>
          <button
            type="button"
            class="erp-seg-btn"
            :class="{ 'is-active': (entityModes[activeEntityField.key] || activeEntityField.mode || 'multi') === 'single' }"
            @click="entityModes[activeEntityField.key] = 'single'"
          >
            单选
          </button>
        </div>
        <input
          v-model="entitySearch"
          type="text"
          class="erp-input"
          placeholder="按名称 / ID / 区域检索..."
          @input="grid.syncResolvedCatalogs(entitySearch)"
        />
        <button type="button" class="erp-btn" @click="updateScalarField(activeEntityField.key, [])">清空</button>
        <button type="button" class="erp-btn erp-btn-primary" @click="activeEntityFieldKey = null">完成</button>
      </div>
      <table class="erp-entity-table">
        <thead>
          <tr>
            <th style="width: 32px;"></th>
            <th v-for="ec in getEntityColumns(activeEntityField)" :key="ec.key">{{ ec.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in grid.getEntityCatalog(activeEntityField).filter((x) => !entitySearch || JSON.stringify(x).toLowerCase().includes(entitySearch.toLowerCase()))"
            :key="item[activeEntityField.valueField || 'id']"
            :class="{ 'is-sel': (grid.filterState.value[activeEntityField.key] || []).includes(item[activeEntityField.valueField || 'id']) }"
            @click="grid.toggleEntityId(activeEntityField.key, item[activeEntityField.valueField || 'id'], entityModes[activeEntityField.key] || activeEntityField.mode || 'multi')"
          >
            <td>
              <input
                type="checkbox"
                :checked="(grid.filterState.value[activeEntityField.key] || []).includes(item[activeEntityField.valueField || 'id'])"
                @click.stop
                @change="grid.toggleEntityId(activeEntityField.key, item[activeEntityField.valueField || 'id'], entityModes[activeEntityField.key] || activeEntityField.mode || 'multi')"
              />
            </td>
            <td v-for="ec in getEntityColumns(activeEntityField)" :key="ec.key">
              <span>{{ item[ec.key] }}</span>
              <span v-if="ec.key === (activeEntityField.displayField || 'name') && item.isDupName" class="erp-dup-tag">同名独立ID</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Column Config Panel (Independent of Filter State) -->
    <div v-if="showColChooser && features.columnConfig !== false" class="erp-popover-panel">
      <div class="erp-pop-head">
        <strong>列配置（独立于筛选状态，按 tableKey 持久化）</strong>
        <button type="button" class="erp-btn" @click="grid.resetColumns()">恢复默认列</button>
        <button type="button" class="erp-btn erp-btn-primary" @click="showColChooser = false">完成</button>
      </div>
      <div class="erp-opt-grid">
        <div v-for="col in grid.localColumns.value" :key="col.key" class="erp-col-item">
          <label style="display: inline-flex; align-items: center; gap: 6px;">
            <input type="checkbox" :checked="col.visible !== false" @change="grid.toggleColumnVisible(col.key)" />
            <span>{{ col.customLabel || col.label }}</span>
          </label>
          <span style="display: inline-flex; gap: 4px;">
            <button type="button" class="erp-mini-btn" :class="{ 'is-active': col.pinned === 'left' }" @click="grid.toggleColumnPin(col.key, 'left')">左</button>
            <button type="button" class="erp-mini-btn" :class="{ 'is-active': col.pinned === 'right' }" @click="grid.toggleColumnPin(col.key, 'right')">右</button>
          </span>
        </div>
      </div>
    </div>

    <!-- Unified Active Filter Chips Bar -->
    <div v-if="grid.activeChips.value.length" class="erp-chips-bar">
      <span class="erp-muted">已生效条件 ({{ grid.activeChips.value.length }}):</span>
      <span v-for="chip in grid.activeChips.value" :key="chip.id" class="erp-chip">
        <span class="erp-chip-src">{{ chip.src }}</span>
        <span>{{ chip.text }}</span>
        <button type="button" class="erp-chip-x" @click="grid.clearChip(chip.id)">✕</button>
      </span>
      <button type="button" class="erp-link-btn" @click="grid.resetAllFilters()">清除全部筛选（保留列设置）</button>
    </div>

    <!-- Data Table -->
    <div class="erp-table-wrap">
      <table class="erp-table">
        <thead>
          <tr>
            <th v-if="features.rowNumber !== false" style="width: 42px;">#</th>
            <th v-if="features.selection" style="width: 36px;"></th>
            <th
              v-for="col in grid.visibleColumns.value"
              :key="col.key"
              :style="{ minWidth: col.width + 'px', textAlign: isNumericColumnType(col.type) ? 'right' : 'left' }"
            >
              <button
                v-if="col.sortable !== false"
                type="button"
                class="erp-th-btn"
                @click="grid.toggleSort(col.key)"
              >
                <span>{{ col.customLabel || col.label }}</span>
                <span v-if="grid.sortState.value?.key === col.key">
                  {{ grid.sortState.value.dir === 'asc' ? '▲' : '▼' }}
                </span>
              </button>
              <span v-else>{{ col.customLabel || col.label }}</span>
            </th>
          </tr>
          <tr v-if="features.autoFilter !== false && showAutoFilterRow" class="erp-af-row">
            <th v-if="features.rowNumber !== false"></th>
            <th v-if="features.selection"></th>
            <th v-for="col in grid.visibleColumns.value" :key="col.key">
              <input
                v-model="grid.autoFilters[col.key]"
                type="text"
                class="erp-af-input"
                :placeholder="isNumericColumnType(col.type) ? '=0 / >10' : '筛选...'"
                @input="grid.page.value = 1; grid.emitFilterUpdates()"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="grid.pagedRows.value.length === 0">
            <td :colspan="grid.visibleColumns.value.length + (features.rowNumber !== false ? 1 : 0) + (features.selection ? 1 : 0)" class="erp-empty">
              当前条件下暂无匹配记录
            </td>
          </tr>
          <tr
            v-for="(row, rIdx) in grid.pagedRows.value"
            :key="row[rowKey] ?? rIdx"
            class="erp-data-row"
            @click="emit('row-click', row)"
          >
            <td v-if="features.rowNumber !== false" class="erp-muted">
              {{ (grid.page.value - 1) * pageSize + rIdx + 1 }}
            </td>
            <td v-if="features.selection" @click.stop>
              <input
                type="checkbox"
                :checked="selectedRowKeys.has(row[rowKey])"
                @change="toggleRowSelect(row)"
              />
            </td>
            <td
              v-for="col in grid.visibleColumns.value"
              :key="col.key"
              :style="{ textAlign: isNumericColumnType(col.type) ? 'right' : 'left' }"
              :class="{ 'erp-mono': isNumericColumnType(col.type) }"
            >
              <slot :name="`cell-${col.key}`" :row="row" :column="col" :value="row[col.key]">
                <template v-if="row[col.key] === '' || row[col.key] === null || row[col.key] === undefined">
                  <span class="erp-undef">未定义</span>
                </template>
                <template v-else>
                  {{ formatCellValue(col, row[col.key]) }}
                  <span v-if="col.codeKey && row[col.codeKey]" class="erp-code-tag">{{ row[col.codeKey] }}</span>
                </template>
              </slot>
            </td>
          </tr>
        </tbody>
        <tfoot v-if="features.summary !== false && grid.filteredRows.value.length > 0">
          <tr class="erp-foot-row">
            <td v-if="features.rowNumber !== false">汇总</td>
            <td v-if="features.selection"></td>
            <td
              v-for="(col, ci) in grid.visibleColumns.value"
              :key="col.key"
              :style="{ textAlign: isNumericColumnType(col.type) ? 'right' : 'left' }"
              :class="{ 'erp-mono': isNumericColumnType(col.type) }"
            >
              <template v-if="ci === 0 && grid.summaryValues.value[col.key] === undefined">
                共 {{ grid.filteredRows.value.length }} 条
              </template>
              <template v-else-if="grid.summaryValues.value[col.key] !== undefined && grid.summaryValues.value[col.key] !== null">
                {{ formatCellValue(col, grid.summaryValues.value[col.key]) }}
              </template>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- Pagination -->
    <footer v-if="features.pagination !== false" class="erp-pager">
      <span class="erp-muted">第 {{ grid.page.value }} / {{ grid.totalPages.value }} 页 · 匹配 {{ grid.filteredRows.value.length }} 条</span>
      <div style="display: inline-flex; gap: 6px;">
        <button type="button" class="erp-btn" :disabled="grid.page.value <= 1" @click="grid.page.value--">上一页</button>
        <button type="button" class="erp-btn" :disabled="grid.page.value >= grid.totalPages.value" @click="grid.page.value++">下一页</button>
      </div>
    </footer>

    <!-- Built-in FM-23 Compound Filter Modal -->
    <div v-if="showAdvModal" class="erp-modal-mask" @click.self="showAdvModal = false">
      <div class="erp-modal-card">
        <div class="erp-pop-head">
          <strong>高级筛选器 (AND / OR)</strong>
          <button
            v-if="advDraft.kind === 'group'"
            type="button"
            class="erp-btn"
            @click="advDraft.logic = advDraft.logic === 'AND' ? 'OR' : 'AND'"
          >
            逻辑：{{ advDraft.logic }}
          </button>
        </div>
        <div v-if="advDraft.kind === 'group'" class="erp-adv-list">
          <div v-for="(cond, idx) in advDraft.children" :key="cond.id" class="erp-adv-row">
            <template v-if="cond.kind === 'cond'">
              <select v-model="cond.field" class="erp-select">
                <option v-for="c in grid.localColumns.value" :key="c.key" :value="c.key">{{ c.customLabel || c.label }}</option>
              </select>
              <select v-model="cond.op" class="erp-select">
                <option v-for="op in grid.AST_OPERATORS" :key="op.id" :value="op.id">{{ op.label }}</option>
              </select>
              <input v-model="cond.val" type="text" class="erp-input" placeholder="值" />
              <button type="button" class="erp-mini-btn" @click="removeAdvCond(idx)">✕</button>
            </template>
          </div>
          <button type="button" class="erp-btn" @click="addAdvCond()">+ 添加条件</button>
        </div>
        <div class="erp-pop-head" style="justify-content: flex-end; margin-top: 10px;">
          <button type="button" class="erp-btn" @click="grid.advFilter.value = null; showAdvModal = false; grid.emitFilterUpdates()">清空</button>
          <button type="button" class="erp-btn" @click="showAdvModal = false">取消</button>
          <button type="button" class="erp-btn erp-btn-primary" @click="applyAdvModal()">应用筛选</button>
        </div>
      </div>
    </div>

    <!-- Custom Business Modal Slot -->
    <slot
      name="custom-filter-modal"
      :open="showCustomModal"
      :current="grid.customFilter.value"
      :confirm="handleCustomModalConfirm"
      :cancel="handleCustomModalCancel"
    />
  </section>
</template>

<style scoped>
.erp-grid-shell {
  --bg: var(--kb-bg-surface, #ffffff);
  --bg-muted: var(--kb-bg-subtle, #f8fafc);
  --ink: var(--kb-text-primary, #0f172a);
  --muted: var(--kb-text-muted, #64748b);
  --line: var(--kb-border-subtle, #e2e8f0);
  --accent: var(--kb-accent-blue, #2563eb);
  --accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  font-size: 12px;
}

.erp-grid-head,
.erp-query-bar,
.erp-chips-bar,
.erp-pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
}

.erp-grid-head {
  justify-content: space-between;
}

.erp-head-title-wrap,
.erp-head-tools,
.erp-q-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.erp-head-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.erp-head-code,
.erp-head-stat,
.erp-code-tag {
  font-family: var(--kb-font-mono, ui-monospace, monospace);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--bg-muted);
  border: 1px solid var(--line);
  color: var(--muted);
}

.erp-query-bar {
  background: var(--bg-muted);
  align-items: flex-end;
}

.erp-flt-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.erp-flt-wide {
  min-width: 220px;
  flex: 1 1 220px;
  max-width: 300px;
}

.erp-flt-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
}

.erp-flt-combo,
.erp-date-pair,
.erp-date-end {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.erp-input,
.erp-select,
.erp-date-input,
.erp-trigger,
.erp-btn {
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  color: var(--ink);
  font: inherit;
}

.erp-num-input {
  width: 72px;
}

.erp-trigger,
.erp-btn {
  cursor: pointer;
  white-space: nowrap;
}

.erp-trigger.has-val,
.erp-btn.is-active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.erp-btn-primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

.erp-seg {
  display: inline-flex;
  border: 1px solid var(--line);
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg);
}

.erp-seg-btn {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 0 8px;
  height: 26px;
  cursor: pointer;
  font: inherit;
  white-space: nowrap;
}

.erp-seg-btn.is-active {
  background: var(--accent);
  color: #ffffff;
}

.erp-check-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  cursor: pointer;
}

.erp-popover-panel {
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.erp-pop-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.erp-opt-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.erp-opt-item,
.erp-col-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg-muted);
}

.erp-entity-table {
  width: 100%;
  border-collapse: collapse;
}

.erp-entity-table th,
.erp-entity-table td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--line);
  text-align: left;
}

.erp-entity-table tr.is-sel {
  background: var(--accent-soft);
}

.erp-dup-tag {
  margin-left: 6px;
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent);
}

.erp-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
}

.erp-chip-src {
  font-weight: 700;
  color: var(--accent);
}

.erp-chip-x,
.erp-link-btn,
.erp-mini-btn,
.erp-th-btn {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  padding: 0 2px;
}

.erp-link-btn {
  margin-left: auto;
  color: var(--accent);
}

.erp-table-wrap {
  overflow-x: auto;
}

.erp-table {
  width: 100%;
  border-collapse: collapse;
}

.erp-table th,
.erp-table td {
  padding: 7px 10px;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

.erp-table thead th {
  background: var(--bg-muted);
  font-weight: 600;
}

.erp-af-input {
  width: 100%;
  height: 24px;
  padding: 0 6px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: var(--bg);
  color: var(--ink);
  font: inherit;
}

.erp-foot-row td {
  background: var(--bg-muted);
  font-weight: 700;
}

.erp-mono {
  font-family: var(--kb-font-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}

.erp-muted {
  color: var(--muted);
}

.erp-undef {
  color: var(--muted);
  font-style: italic;
}

.erp-empty {
  text-align: center;
  padding: 24px;
  color: var(--muted);
}

.erp-pager {
  border-bottom: 0;
  justify-content: space-between;
}

.erp-modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 40;
}

.erp-modal-card {
  width: min(560px, 92vw);
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 14px;
}

.erp-adv-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.erp-adv-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
</style>
