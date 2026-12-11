export declare const UNDEFINED_OPTION_VALUE = '__UNDEF__';

export type FilterTier = 'minimal' | 'standard' | 'full';
export type TextOperator = 'contains' | 'eq' | 'starts_with' | 'ends_with';
export type NumericOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'not_between';
export type ColumnType = 'text' | 'number' | 'currency' | 'percent';
export type ColumnFormat = '' | 'n0' | 'n2' | 'n4' | 'c2' | 'p1';
export type AggMode = 'SUM' | 'AVG' | 'COUNT' | 'MAX' | 'MIN' | 'NONE' | 'FORMULA';
export type DateGranularity = 'day' | 'month';
export type TriStateValue = 'all' | 'yes' | 'no';

export interface ErpColumnConfig<TRow = Record<string, any>> {
  key: string;
  label: string;
  customLabel?: string;
  band?: string;
  type: ColumnType;
  format?: ColumnFormat;
  width: number;
  visible?: boolean;
  pinned?: 'left' | 'right' | false;
  sortable?: boolean;
  groupable?: boolean;
  mergeable?: boolean;
  editable?: boolean;
  editorType?: 'number' | 'lookup' | 'text';
  lookupSource?: string;
  codeKey?: string;
  required?: boolean;
  isInt?: boolean;
  aggType?: 'formula' | 'default';
  summaryFormula?: (rows: TRow[]) => number;
  printable?: boolean;
}

export interface EntityOption {
  id: string;
  code?: string;
  name: string;
  region?: string;
  meta?: string;
  isDupName?: boolean;
  [key: string]: any;
}

export interface DateBasisOption {
  key: string;
  label: string;
  timestampKey?: string;
}

export interface NumericFieldOption {
  key: string;
  label: string;
}

export type FilterFieldControl =
  | 'text'
  | 'option'
  | 'date-range'
  | 'entity'
  | 'tristate'
  | 'rule-toggle'
  | 'numeric'
  | 'compound-ast';

export interface BaseFilterField {
  key: string;
  label: string;
  control: FilterFieldControl;
  tier?: FilterTier;
}

export interface TextFilterField extends BaseFilterField {
  control: 'text';
  fields: string[];
  operators?: TextOperator[];
  defaultOp?: TextOperator;
  defaultValue?: string;
  placeholder?: string;
}

export interface OptionFilterField extends BaseFilterField {
  control: 'option';
  field?: string;
  mode?: 'single' | 'multi';
  searchable?: boolean;
  allowUndefined?: boolean;
  optionsSource?: string;
  options?: string[];
  allLabel?: string;
  defaultValue?: string[];
}

export interface DateRangeFilterField extends BaseFilterField {
  control: 'date-range';
  bases: DateBasisOption[];
  granularities?: DateGranularity[];
  inclusiveEndOfDay?: boolean;
  defaultBasis?: string;
  defaultValue?: {
    basis?: string;
    granularity?: DateGranularity;
    fromOn?: boolean;
    from?: string;
    monthFrom?: string;
    toOn?: boolean;
    to?: string;
    monthTo?: string;
  };
}

export interface EntityFilterField extends BaseFilterField {
  control: 'entity';
  rowValueField?: string;
  mode?: 'single' | 'multi';
  searchable?: boolean;
  displayField?: string;
  valueField?: string;
  columns?: Array<{ key: string; label: string } | string>;
  optionsSource?: string;
  options?: EntityOption[];
  allLabel?: string;
  defaultValue?: string[];
}

export interface TriStateFilterField extends BaseFilterField {
  control: 'tristate';
  field?: string;
  trueValue?: any;
  options?: TriStateValue[];
  labels?: { all?: string; yes?: string; no?: string };
  predicate?: (row: Record<string, any>, value: TriStateValue) => boolean;
  defaultValue?: TriStateValue;
}

export interface RuleToggleFilterField extends BaseFilterField {
  control: 'rule-toggle';
  field?: string;
  ruleId?: string;
  description?: string;
  predicate?: (row: Record<string, any>) => boolean;
  defaultValue?: boolean;
}

export interface NumericFilterField extends BaseFilterField {
  control: 'numeric';
  fields: Array<string | NumericFieldOption>;
  operators?: NumericOperator[];
  zeroIsValid?: boolean;
  defaultField?: string;
  defaultOp?: NumericOperator;
  defaultValue?: {
    field?: string;
    op?: NumericOperator;
    val?: string;
    val2?: string;
  };
}

export interface CompoundAstFilterField extends BaseFilterField {
  control: 'compound-ast';
  logic?: Array<'AND' | 'OR'>;
  customModalSlot?: string;
}

export type FilterFieldConfig =
  | TextFilterField
  | OptionFilterField
  | DateRangeFilterField
  | EntityFilterField
  | TriStateFilterField
  | RuleToggleFilterField
  | NumericFilterField
  | CompoundAstFilterField;

export interface FilterSchemaConfig {
  tier?: FilterTier;
  fields: FilterFieldConfig[];
}

export interface FilterAstCondition {
  id: string;
  kind: 'cond';
  field: string;
  op: string;
  val: string;
  val2?: string;
}

export interface FilterAstGroup {
  id: string;
  kind: 'group';
  logic: 'AND' | 'OR';
  children: Array<FilterAstGroup | FilterAstCondition>;
}

export type FilterAstNode = FilterAstGroup | FilterAstCondition;

export interface ActiveFilterChip {
  id: string;
  src: string;
  text: string;
}

export declare const TIER_RANK: Readonly<Record<FilterTier, number>>;
export declare const AST_OPERATORS: ReadonlyArray<{ id: string; label: string; args: number }>;

export declare function getLastDayOfMonth(year: number, month: number): number;
export declare function monthToRangeStartIso(ym: string): string;
export declare function monthToRangeEndIso(ym: string): string;
export declare function convertDateRangeGranularity<T extends Record<string, any>>(
  rangeState: T,
  targetGran: DateGranularity
): T & { granularity: DateGranularity; from?: string; to?: string; monthFrom?: string; monthTo?: string };
export declare function resolveDateRangeBounds(
  rangeState: {
    granularity?: DateGranularity;
    from?: string;
    to?: string;
    monthFrom?: string;
    monthTo?: string;
  },
  inclusiveEndOfDay?: boolean
): { startBound: string; endBound: string };

export declare function toFiniteNumber(v: unknown): number;
export declare function hasNumericInput(v: unknown): boolean;
export declare function evalNumericComparison(
  cellVal: unknown,
  op: string,
  val1: unknown,
  val2?: unknown
): boolean;
export declare function parseColumnNumericExpr(
  rawExpr: string
):
  | { kind: 'empty' | 'pending' | 'invalid' }
  | { kind: 'valid'; op: NumericOperator; val1: number; val2?: number };
export declare function matchColumnNumericFilter(cellVal: unknown, rawExpr: string): boolean;

export declare function matchTextOp(haystack: unknown, needle: unknown, op?: TextOperator): boolean;
export declare function matchOptionValues(cellVal: unknown, selectedVals: string[]): boolean;
export declare function isNumericColumnType(type: string): boolean;
export declare function evalAstCondition(
  row: Record<string, any>,
  cond: FilterAstCondition,
  fields?: Array<{ key: string; type?: string }>
): boolean;
export declare function evalFilterAst(
  row: Record<string, any>,
  node: FilterAstNode | null,
  fields?: Array<{ key: string; type?: string }>
): boolean;
export declare function formatAstToText(
  node: FilterAstNode | null,
  fields?: Array<{ key: string; label: string; customLabel?: string }>
): string;

export declare function withFilterTier(filterSchema: FilterSchemaConfig, tier: FilterTier): FilterSchemaConfig;
export declare function getVisibleFilterFields(
  filterSchema: FilterSchemaConfig,
  activeTier?: FilterTier
): FilterFieldConfig[];
export declare function createDefaultFilterState(filterSchema: FilterSchemaConfig): Record<string, any>;

export interface EvaluateFiltersParams<TRow = Record<string, any>> {
  filterSchema?: FilterSchemaConfig;
  activeTier?: FilterTier;
  filterState?: Record<string, any>;
  autoFilters?: Record<string, string>;
  columns?: ErpColumnConfig<TRow>[];
  advFilter?: FilterAstNode | null;
  advFields?: Array<{ key: string; label: string; type?: string }>;
  customFilter?: Record<string, any> | null;
  customFilterEvaluator?: ((row: TRow, customFilter: Record<string, any>) => boolean) | null;
  skipKeys?: { has(key: string): boolean } | string[] | null;
}

export declare function evaluateRowFilters<TRow extends Record<string, any>>(
  row: TRow,
  params?: EvaluateFiltersParams<TRow>
): boolean;

export declare function filterAndSortRows<TRow extends Record<string, any>>(
  rows: TRow[],
  params?: EvaluateFiltersParams<TRow> & { sort?: { key: string; dir: 'asc' | 'desc' } | null }
): TRow[];

export declare function computeColumnAggregation<TRow extends Record<string, any>>(
  rows: TRow[],
  column: ErpColumnConfig<TRow>,
  mode: AggMode
): number | null;

export declare function describeActiveFilters(
  params?: EvaluateFiltersParams & {
    customFilterLabel?: string;
    entityCatalogs?: Record<string, EntityOption[]>;
  }
): ActiveFilterChip[];

export declare function clearSingleFilter(
  filterSchema: FilterSchemaConfig | undefined,
  filterState: Record<string, any>,
  autoFilters: Record<string, string>,
  chipId: string
): {
  filterState: Record<string, any>;
  autoFilters: Record<string, string>;
  clearAdv: boolean;
  clearCustom: boolean;
};
