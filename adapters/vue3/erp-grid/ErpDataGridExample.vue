<script setup lang="ts">
import { computed, ref } from 'vue';
import ErpDataGrid from './ErpDataGrid.vue';
import { inventoryQueryConfig, salesLedgerConfig } from './presets';

const activeTableId = ref<'sales' | 'inventory'>('sales');
const activeFilters = ref<Record<string, any>>({});

const activeConfig = computed(() =>
  activeTableId.value === 'sales' ? salesLedgerConfig : inventoryQueryConfig
);
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px; padding: 16px;">
    <div style="display: flex; align-items: center; gap: 8px;">
      <strong>同一组件仅换配置切换：</strong>
      <button type="button" @click="activeTableId = 'sales'">销售台账 (48条)</button>
      <button type="button" @click="activeTableId = 'inventory'">库存查询 (36条)</button>
    </div>

    <ErpDataGrid
      :table-key="activeConfig.tableKey"
      :title="activeConfig.title"
      :code="activeConfig.code"
      :columns="activeConfig.columns"
      :data="activeConfig.rows"
      :filter-schema="activeConfig.filterSchema"
      :entity-providers="activeConfig.entityCatalogs"
      :default-sort="activeConfig.defaultSort"
      :default-aggs="activeConfig.defaultAggs"
      v-model:filters="activeFilters"
    />
  </div>
</template>
