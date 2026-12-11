import type {
  AggMode,
  EntityOption,
  ErpColumnConfig,
  FilterSchemaConfig,
} from './erp-grid-engine';

export interface ErpTablePreset<TRow = Record<string, any>> {
  tableKey: string;
  title: string;
  code: string;
  rowKey: string;
  columns: ErpColumnConfig<TRow>[];
  filterSchema: FilterSchemaConfig;
  entityCatalogs: Record<string, EntityOption[]>;
  defaultSort: { key: string; dir: 'asc' | 'desc' };
  defaultAggs: Record<string, AggMode>;
  rows: TRow[];
}

export declare const salesLedgerConfig: ErpTablePreset<Record<string, any>>;
export declare const inventoryQueryConfig: ErpTablePreset<Record<string, any>>;
