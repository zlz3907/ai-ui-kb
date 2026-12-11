/**
 * ai-ui-kb Dual-Table Schema Presets (Zero Dependencies · Pure ESM)
 *
 * Proves the same config-driven ErpDataGrid / headless engine runs two completely
 * distinct ERP tables merely by swapping configuration:
 *   1. salesLedgerConfig    (「销售台账」 - 48 rows)
 *   2. inventoryQueryConfig (「库存查询」 - 36 rows)
 */

function shiftIsoDate(iso, addDays) {
  const parts = iso.split('-').map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + addDays));
  return d.toISOString().slice(0, 10);
}

/* ── 1. Sales Ledger (「销售台账」, 48 Deterministic Rows) ── */

const SALES_CATALOGS = {
  customer: [
    { id: 'CUS-1001', code: 'CUS-1001', name: '华东配件集团', region: '华东大区 · 苏州', meta: '华东大区 · 月结30天' },
    { id: 'CUS-1002', code: 'CUS-1002', name: '星河联采集团', region: '华东大区 · 上海', meta: '华东大区 · 电商同步', isDupName: true },
    { id: 'CUS-1009', code: 'CUS-1009', name: '星河联采集团', region: '华南大区 · 深圳', meta: '华南大区 · 月结30天', isDupName: true },
    { id: 'CUS-1003', code: 'CUS-1003', name: '直营门店', region: '上海直营 · 嘉定', meta: '上海直营 · 现结' },
    { id: 'CUS-1004', code: 'CUS-1004', name: '北辰重工服务站', region: '华北大区 · 北京', meta: '华北KA · 月结45天' },
    { id: 'CUS-1005', code: 'CUS-1005', name: '锦程汽配连锁', region: '华南大区 · 广州', meta: '华南大区 · 月结30天' },
  ],
  warehouse: [
    { id: 'WH-EC01', code: 'WH-EC01', name: '华东总仓', region: '江苏昆山', meta: '江苏昆山 · 主分拨' },
    { id: 'WH-SC02', code: 'WH-SC02', name: '华南保税仓', region: '广东深圳', meta: '广东深圳 · 保税' },
    { id: 'WH-SW03', code: 'WH-SW03', name: '西南分拨仓', region: '四川成都', meta: '四川成都 · 区域仓' },
    { id: 'WH-SH04', code: 'WH-SH04', name: '上海直营仓', region: '上海嘉定', meta: '上海嘉定 · 前置仓' },
  ],
};

function buildSalesRows() {
  const CUST_CODE_MAP = {
    '华东配件集团': 'CUS-1001',
    '星河联采集团': 'CUS-1002',
    '直营门店': 'CUS-1003',
    '北辰重工服务站': 'CUS-1004',
    '锦程汽配连锁': 'CUS-1005',
  };
  const WH_CODE_MAP = {
    '华东总仓': 'WH-EC01',
    '华南保税仓': 'WH-SC02',
    '西南分拨仓': 'WH-SW03',
    '上海直营仓': 'WH-SH04',
  };
  const baseRows = [
    {
      id: 1, docNo: 'SO-20260401-018', ecomOrderNo: 'EC-9088412', docType: '正常销售',
      customer: '华东配件集团', orderDate: '2026-04-01', billingMode: '月结30天',
      warehouse: '华东总仓', salesperson: '陈明远', printStatus: '已打印',
      totalQty: 140, actualAmount: 48600, billedAmount: 51200, taxExclAmount: 43008.85, discountedAmount: 48600,
      status: '库房未完审',
      items: [
        { sku: 'BRK-902', name: '陶瓷制动片总成', qty: 80, price: 320 },
        { sku: 'FLT-410', name: '全合成机滤套装', qty: 60, price: 383.33 },
      ],
    },
    {
      id: 2, docNo: 'SO-20260402-024', ecomOrderNo: 'EC-9088530', docType: '正常销售',
      customer: '华东配件集团', orderDate: '2026-04-02', billingMode: '月结30天',
      warehouse: '华东总仓', salesperson: '陈明远', printStatus: '已打印',
      totalQty: 95, actualAmount: 31800, billedAmount: 33500, taxExclAmount: 28141.59, discountedAmount: 31800,
      status: '财务未审',
      items: [
        { sku: 'SHK-312', name: '前桥液压减震器', qty: 50, price: 420 },
        { sku: 'BEL-108', name: '正时皮带组件', qty: 45, price: 240 },
      ],
    },
    {
      id: 3, docNo: 'SO-20260402-031', ecomOrderNo: 'EC-9088605', docType: '正常销售',
      customer: '华东配件集团', orderDate: '2026-04-02', billingMode: '现结',
      warehouse: '华南保税仓', salesperson: '林若溪', printStatus: '未打印',
      totalQty: 60, actualAmount: 22400, billedAmount: 22400, taxExclAmount: 19823.01, discountedAmount: 22400,
      status: '已审结',
      items: [
        { sku: 'ALT-774', name: '12V 高效发电机', qty: 20, price: 820 },
        { sku: 'SPK-022', name: '铱金火花塞 4支装', qty: 40, price: 150 },
      ],
    },
    {
      id: 4, docNo: 'SO-20260403-009', ecomOrderNo: 'EC-9088719', docType: '正常销售',
      customer: '星河联采集团', orderDate: '2026-04-03', billingMode: '电商同步',
      warehouse: '华东总仓', salesperson: '林若溪', printStatus: '未打印',
      totalQty: 45, actualAmount: 14250, billedAmount: 15000, taxExclAmount: 12610.62, discountedAmount: 14250,
      status: '未结清',
      items: [
        { sku: 'LED-550', name: '矩阵前照灯模组', qty: 15, price: 650 },
        { sku: 'WIP-112', name: '无骨硅胶雨刮对装', qty: 30, price: 150 },
      ],
    },
    {
      id: 5, docNo: 'SO-20260403-017', ecomOrderNo: 'EC-9088790', docType: '正常销售',
      customer: '星河联采集团', orderDate: '2026-04-03', billingMode: '电商同步',
      warehouse: '西南分拨仓', salesperson: '周致远', printStatus: '已打印',
      totalQty: 120, actualAmount: 36900, billedAmount: 39000, taxExclAmount: 32654.87, discountedAmount: 36900,
      status: '财务未审',
      items: [
        { sku: 'CLU-608', name: '离合器压盘总成', qty: 40, price: 540 },
        { sku: 'HUB-219', name: '轮毂轴承单元', qty: 80, price: 191.25 },
      ],
    },
    {
      id: 6, docNo: 'SO-20260404-004', ecomOrderNo: 'EC-9088902', docType: '正常销售',
      customer: '直营门店', orderDate: '2026-04-04', billingMode: '现结',
      warehouse: '上海直营仓', salesperson: '苏念安', printStatus: '已打印',
      totalQty: 84, actualAmount: 27600, billedAmount: 28800, taxExclAmount: 24424.78, discountedAmount: 27600,
      status: '已审结',
      items: [
        { sku: 'OIL-053', name: '0W-40 全合成机油 4L', qty: 60, price: 320 },
        { sku: 'AIR-309', name: '活性炭空调滤芯', qty: 24, price: 350 },
      ],
    },
    {
      id: 7, docNo: 'SO-20260405-012', ecomOrderNo: 'EC-9089015', docType: '正常销售',
      customer: '直营门店', orderDate: '2026-04-05', billingMode: '现结',
      warehouse: '上海直营仓', salesperson: '苏念安', printStatus: '未打印',
      totalQty: 52, actualAmount: 19400, billedAmount: 20500, taxExclAmount: 17168.14, discountedAmount: 19400,
      status: '库房未完审',
      items: [
        { sku: 'BAT-880', name: 'AGM 启停蓄电池', qty: 22, price: 680 },
        { sku: 'SEN-401', name: '氧传感器原厂件', qty: 30, price: 148 },
      ],
    },
    {
      id: 8, docNo: 'SO-20260405-029', ecomOrderNo: 'EC-9089144', docType: '正常销售',
      customer: '华东配件集团', orderDate: '2026-04-05', billingMode: '月结30天',
      warehouse: '华南保税仓', salesperson: '陈明远', printStatus: '已打印',
      totalQty: 210, actualAmount: 74500, billedAmount: 78000, taxExclAmount: 65929.2, discountedAmount: 74500,
      status: '未结清',
      items: [
        { sku: 'TUR-901', name: '涡轮增压器核心总成', qty: 30, price: 1850 },
        { sku: 'RAD-225', name: '全铝散热器总成', qty: 180, price: 105.56 },
      ],
    },
    {
      id: 9, docNo: 'SR-20260404-002', ecomOrderNo: 'EC-9088412-R', docType: '退货红冲',
      customer: '华东配件集团', orderDate: '2026-04-04', billingMode: '月结30天',
      warehouse: '华东总仓', salesperson: '陈明远', printStatus: '已打印',
      totalQty: -18, actualAmount: -6480, billedAmount: -6480, taxExclAmount: -5734.51, discountedAmount: -6480,
      status: '财务未审',
      items: [{ sku: 'BRK-902', name: '陶瓷制动片总成（包装破损退回）', qty: -18, price: 360 }],
    },
    {
      id: 10, docNo: 'SR-20260406-005', ecomOrderNo: 'EC-9088902-R', docType: '退货红冲',
      customer: '直营门店', orderDate: '2026-04-06', billingMode: '现结',
      warehouse: '上海直营仓', salesperson: '苏念安', printStatus: '未打印',
      totalQty: -12, actualAmount: -4200, billedAmount: -4200, taxExclAmount: -3716.81, discountedAmount: -4200,
      status: '库房未完审',
      items: [{ sku: 'AIR-309', name: '活性炭空调滤芯（型号错发）', qty: -12, price: 350 }],
    },
    {
      id: 11, docNo: 'SR-20260407-008', ecomOrderNo: 'EC-9088719-R', docType: '退货红冲',
      customer: '星河联采集团', orderDate: '2026-04-07', billingMode: '电商同步',
      warehouse: '西南分拨仓', salesperson: '周致远', printStatus: '已打印',
      totalQty: -8, actualAmount: -2960, billedAmount: -3100, taxExclAmount: -2619.47, discountedAmount: -2960,
      status: '已审结',
      items: [{ sku: 'LED-550', name: '矩阵前照灯模组（质检退回）', qty: -8, price: 370 }],
    },
    {
      id: 12, docNo: 'TR-20260403-003', ecomOrderNo: '', docType: '调拨单',
      customer: '直营门店', orderDate: '2026-04-03', billingMode: '内部调拨',
      warehouse: '上海直营仓', salesperson: '周致远', printStatus: '已打印',
      totalQty: 75, actualAmount: 18750, billedAmount: 18750, taxExclAmount: 16592.92, discountedAmount: 18750,
      status: '已审结',
      items: [
        { sku: 'OIL-053', name: '0W-40 全合成机油 4L', qty: 45, price: 250 },
        { sku: 'FLT-410', name: '全合成机滤套装', qty: 30, price: 250 },
      ],
    },
    {
      id: 13, docNo: 'TR-20260406-011', ecomOrderNo: '', docType: '调拨单',
      customer: '星河联采集团', orderDate: '2026-04-06', billingMode: '内部调拨',
      warehouse: '华南保税仓', salesperson: '林若溪', printStatus: '未打印',
      totalQty: 110, actualAmount: 29700, billedAmount: 29700, taxExclAmount: 26283.19, discountedAmount: 29700,
      status: '库房未完审',
      items: [{ sku: 'HUB-219', name: '轮毂轴承单元', qty: 110, price: 270 }],
    },
    {
      id: 14, docNo: 'TR-20260407-015', ecomOrderNo: '', docType: '调拨单',
      customer: '直营门店', orderDate: '2026-04-07', billingMode: '内部调拨',
      warehouse: '西南分拨仓', salesperson: '苏念安', printStatus: '已打印',
      totalQty: 64, actualAmount: 16320, billedAmount: 16320, taxExclAmount: 14442.48, discountedAmount: 16320,
      status: '未结清',
      items: [{ sku: 'WIP-112', name: '无骨硅胶雨刮对装', qty: 64, price: 255 }],
    },
    {
      id: 15, docNo: 'SO-20260408-006', ecomOrderNo: 'EC-9089402', docType: '正常销售',
      customer: '星河联采集团', orderDate: '2026-04-08', billingMode: '月结30天',
      warehouse: '华东总仓', salesperson: '周致远', printStatus: '未打印',
      totalQty: 88, actualAmount: 26840, billedAmount: 28000, taxExclAmount: 23752.21, discountedAmount: 26840,
      status: '未结清',
      items: [
        { sku: 'BEL-108', name: '正时皮带组件', qty: 48, price: 280 },
        { sku: 'SPK-022', name: '铱金火花塞 4支装', qty: 40, price: 335 },
      ],
    },
  ];

  const whs = ['华东总仓', '华南保税仓', '西南分拨仓', '上海直营仓'];
  const custs = ['华东配件集团', '星河联采集团', '直营门店'];
  const sales = ['陈明远', '林若溪', '周致远', '苏念安'];
  const modes = ['月结30天', '现结', '电商同步', '内部调拨'];
  const sts = ['库房未完审', '财务未审', '未结清', '已审结'];
  const dtypes = ['正常销售', '正常销售', '正常销售', '退货红冲', '调拨单'];
  const skus = [
    ['BRK-902', '陶瓷制动片总成', 320],
    ['FLT-410', '全合成机滤套装', 260],
    ['SHK-312', '前桥液压减震器', 420],
    ['ALT-774', '12V 高效发电机', 780],
    ['LED-550', '矩阵前照灯模组', 640],
    ['HUB-219', '轮毂轴承单元', 220],
  ];

  for (let i = 16; i <= 48; i++) {
    const dt = dtypes[i % dtypes.length];
    const isRet = dt === '退货红冲';
    const sign = isRet ? -1 : 1;
    const qty = sign * (12 + ((i * 19) % 130));
    const sku = skus[i % skus.length];
    const actual = Math.round(qty * sku[2] * 100) / 100;
    const billed = Math.round(actual * (isRet ? 1 : 1.04) * 100) / 100;
    const day = String(1 + ((i * 3) % 28)).padStart(2, '0');
    const month = i % 3 === 0 ? '03' : '04';
    const prefix = isRet ? 'SR' : (dt === '调拨单' ? 'TR' : 'SO');
    baseRows.push({
      id: i,
      docNo: `${prefix}-2026${month}${day}-${String(i).padStart(3, '0')}`,
      ecomOrderNo: dt === '调拨单' ? '' : `EC-909${String(1000 + i * 17)}`,
      docType: dt,
      customer: custs[i % custs.length],
      orderDate: `2026-${month}-${day}`,
      billingMode: dt === '调拨单' ? '内部调拨' : modes[i % 3],
      warehouse: whs[i % whs.length],
      salesperson: sales[i % sales.length],
      printStatus: i % 2 === 0 ? '已打印' : '未打印',
      totalQty: qty,
      actualAmount: actual,
      billedAmount: billed,
      taxExclAmount: Math.round((actual / 1.13) * 100) / 100,
      discountedAmount: actual,
      status: sts[i % sts.length],
      items: [{ sku: sku[0], name: sku[1], qty, price: sku[2] }],
    });
  }

  return baseRows.map((r, idx) => {
    const clone = { ...r };
    if (r.customer === '星河联采集团' && (r.id % 2 === 1)) {
      clone.customerCode = 'CUS-1009';
    } else {
      clone.customerCode = CUST_CODE_MAP[r.customer] || 'CUS-1001';
    }
    if (r.id === 14 || r.id === 27 || r.id === 41) {
      clone.warehouse = '';
      clone.warehouseCode = '';
    } else {
      clone.warehouseCode = WH_CODE_MAP[r.warehouse] || 'WH-EC01';
    }
    if (r.id === 12 || r.id === 33) clone.salesperson = '';
    const firstItem = r.items && r.items[0] ? r.items[0] : { sku: 'SKU-000', name: '' };
    clone.partCode = firstItem.sku;
    clone.partName = firstItem.name;
    clone.barcode = '69012026' + String(10000 + r.id * 37);
    const hh = (r.orderDate === '2026-04-10' || r.orderDate === '2026-04-27')
      ? '22'
      : String(9 + (idx * 3) % 13).padStart(2, '0');
    const mm = (r.orderDate === '2026-04-10' || r.orderDate === '2026-04-27')
      ? '35'
      : String((idx * 17) % 60).padStart(2, '0');
    clone.orderAt = `${r.orderDate} ${hh}:${mm}:00`;
    clone.auditDate = r.status !== '库房未完审' ? shiftIsoDate(r.orderDate, 2) : '';
    clone.auditAt = clone.auditDate ? `${clone.auditDate} 16:40:00` : '';
    clone.settleDate = r.status === '已审结' ? shiftIsoDate(r.orderDate, 6) : '';
    clone.settleAt = clone.settleDate ? `${clone.settleDate} 19:15:00` : '';
    clone.stockAgeDays = idx % 9 === 0 ? 0 : ((idx * 7) % 62) + 1;
    clone.bookMismatch = idx % 6 === 0;
    clone.unitPrice = r.totalQty !== 0 ? r.actualAmount / r.totalQty : 300;
    clone.billedUnitPrice = r.totalQty !== 0 ? r.billedAmount / r.totalQty : clone.unitPrice;
    const costRatio = 0.68 + ((idx * 7) % 13) * 0.012;
    clone.costAmount = Math.round(r.actualAmount * costRatio * 100) / 100;
    clone.profitAmount = Math.round((r.actualAmount - clone.costAmount) * 100) / 100;
    clone.grossMarginPct = r.actualAmount !== 0
      ? Math.round((clone.profitAmount / r.actualAmount) * 1000) / 10
      : 0;
    return clone;
  });
}

export const salesLedgerConfig = {
  tableKey: 'erp-sales-ledger',
  title: '销售台账',
  code: 'ERP · SO-GRID',
  rowKey: 'id',
  columns: [
    { key: 'docNo', label: '单据号', customLabel: '', band: '单据主键', type: 'text', width: 158, visible: true, pinned: 'left', sortable: true, groupable: false, mergeable: false, editable: false, required: true, printable: true },
    { key: 'docType', label: '单据类型', customLabel: '', band: '单据基础', type: 'text', width: 92, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
    { key: 'orderDate', label: '开单日期', customLabel: '', band: '单据基础', type: 'text', width: 100, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
    { key: 'partCode', label: '配件编码', customLabel: '', band: '单据基础', type: 'text', width: 96, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'customer', label: '客户名称', customLabel: '', band: '往来与储运', type: 'text', width: 152, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: true, editorType: 'lookup', lookupSource: 'customer', codeKey: 'customerCode', required: true, printable: true },
    { key: 'warehouse', label: '仓库', customLabel: '', band: '往来与储运', type: 'text', width: 122, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: true, editorType: 'lookup', lookupSource: 'warehouse', codeKey: 'warehouseCode', required: true, printable: true },
    { key: 'billingMode', label: '开单模式', customLabel: '', band: '往来与储运', type: 'text', width: 90, visible: true, pinned: false, sortable: false, groupable: true, mergeable: true, editable: false, printable: true },
    { key: 'stockAgeDays', label: '库龄(天)', customLabel: '', band: '金额与利润', type: 'number', format: 'n0', width: 82, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, isInt: true, printable: true },
    { key: 'totalQty', label: '总数量', customLabel: '', band: '金额与利润', type: 'number', format: 'n0', width: 88, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: true, editorType: 'number', required: true, isInt: true, printable: true },
    { key: 'actualAmount', label: '实售额', customLabel: '', band: '金额与利润', type: 'currency', format: 'c2', width: 112, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: true, editorType: 'number', required: true, printable: true },
    { key: 'billedAmount', label: '开单额', customLabel: '', band: '金额与利润', type: 'currency', format: 'c2', width: 108, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'taxExclAmount', label: '除税额', customLabel: '', band: '金额与利润', type: 'currency', format: 'c2', width: 108, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    {
      key: 'grossMarginPct',
      label: '毛利率',
      customLabel: '',
      band: '金额与利润',
      type: 'percent',
      format: 'p1',
      width: 92,
      visible: true,
      pinned: false,
      sortable: true,
      groupable: false,
      mergeable: false,
      editable: false,
      aggType: 'formula',
      printable: true,
      summaryFormula: (rows) => {
        let sumSales = 0;
        let sumProfit = 0;
        for (let i = 0; i < rows.length; i++) {
          sumSales += Number(rows[i].actualAmount) || 0;
          sumProfit += Number(rows[i].profitAmount) || 0;
        }
        return sumSales !== 0 ? Math.round((sumProfit / sumSales) * 1000) / 10 : 0;
      },
    },
    { key: 'status', label: '状态', customLabel: '', band: '稽核状态', type: 'text', width: 106, visible: true, pinned: 'right', sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
  ],
  filterSchema: {
    tier: 'full',
    fields: [
      {
        key: 'keyword',
        label: '跨字段关键词',
        control: 'text',
        tier: 'minimal',
        fields: ['docNo', 'ecomOrderNo', 'partCode', 'partName', 'barcode', 'customer'],
        operators: ['contains', 'eq', 'starts_with', 'ends_with'],
        defaultOp: 'contains',
        defaultValue: '',
        placeholder: '如 BRK-902 / 制动片 / 6901...',
      },
      {
        key: 'status',
        label: '单据状态',
        control: 'option',
        tier: 'minimal',
        field: 'status',
        mode: 'multi',
        searchable: true,
        allowUndefined: true,
        options: ['库房未完审', '财务未审', '未结清', '已审结'],
        allLabel: '全部状态',
        defaultValue: [],
      },
      {
        key: 'warehouse',
        label: '分店 / 仓库',
        control: 'option',
        tier: 'standard',
        field: 'warehouse',
        mode: 'multi',
        searchable: true,
        allowUndefined: true,
        optionsSource: 'warehouse',
        options: ['华东总仓', '华南保税仓', '西南分拨仓', '上海直营仓'],
        allLabel: '全部分店仓',
        defaultValue: [],
      },
      {
        key: 'dateRange',
        label: '日期筛选',
        control: 'date-range',
        tier: 'standard',
        bases: [
          { key: 'orderDate', label: '开单日', timestampKey: 'orderAt' },
          { key: 'auditDate', label: '审核日', timestampKey: 'auditAt' },
          { key: 'settleDate', label: '结算日', timestampKey: 'settleAt' },
        ],
        granularities: ['day', 'month'],
        inclusiveEndOfDay: true,
        defaultBasis: 'orderDate',
        defaultValue: {
          basis: 'orderDate',
          granularity: 'day',
          fromOn: true,
          from: '2026-03-01',
          monthFrom: '2026-03',
          toOn: true,
          to: '2026-04-30',
          monthTo: '2026-04',
        },
      },
      {
        key: 'customerIds',
        label: '往来客户',
        control: 'entity',
        tier: 'full',
        rowValueField: 'customerCode',
        mode: 'multi',
        searchable: true,
        displayField: 'name',
        valueField: 'id',
        columns: [
          { key: 'name', label: '客户名称' },
          { key: 'id', label: '稳定 ID' },
          { key: 'region', label: '大区 / 结算' },
        ],
        optionsSource: 'customer',
        allLabel: '全部客户',
        defaultValue: [],
      },
      {
        key: 'printTri',
        label: '已打印',
        control: 'tristate',
        tier: 'full',
        field: 'printStatus',
        trueValue: '已打印',
        options: ['all', 'yes', 'no'],
        labels: { all: '全部', yes: '是', no: '否' },
        defaultValue: 'all',
      },
      {
        key: 'ruleMismatch',
        label: '仅显示账实不符',
        control: 'rule-toggle',
        tier: 'full',
        field: 'bookMismatch',
        ruleId: 'book_mismatch',
        defaultValue: false,
      },
      {
        key: 'numeric',
        label: '数值比较',
        control: 'numeric',
        tier: 'full',
        fields: [
          { key: 'stockAgeDays', label: '库龄(天)' },
          { key: 'totalQty', label: '总数量' },
          { key: 'actualAmount', label: '实售额' },
        ],
        operators: ['eq', 'gt', 'gte', 'lt', 'lte', 'between'],
        zeroIsValid: true,
        defaultField: 'stockAgeDays',
        defaultOp: 'eq',
        defaultValue: { field: 'stockAgeDays', op: 'eq', val: '', val2: '' },
      },
      {
        key: 'advFilter',
        label: 'FM-23 复合条件',
        control: 'compound-ast',
        tier: 'full',
        logic: ['AND', 'OR'],
        customModalSlot: '#custom-filter-modal',
      },
    ],
  },
  entityCatalogs: SALES_CATALOGS,
  defaultSort: { key: 'orderDate', dir: 'desc' },
  defaultAggs: {
    stockAgeDays: 'AVG',
    totalQty: 'SUM',
    actualAmount: 'SUM',
    billedAmount: 'SUM',
    taxExclAmount: 'SUM',
    grossMarginPct: 'FORMULA',
  },
  rows: buildSalesRows(),
};

/* ── 2. Inventory Query (「库存查询」, 36 Deterministic Rows) ── */

const INVENTORY_CATALOGS = {
  supplier: [
    { id: 'SUP-2001', code: 'SUP-2001', name: '博世汽车售后', region: '华东 · 上海', meta: '一线原厂 · A类' },
    { id: 'SUP-2002', code: 'SUP-2002', name: '恒泰零部件供应', region: '华东 · 苏州', meta: '华东分厂 · 月结30天', isDupName: true },
    { id: 'SUP-2009', code: 'SUP-2009', name: '恒泰零部件供应', region: '华南 · 深圳', meta: '华南分厂 · 月结45天', isDupName: true },
    { id: 'SUP-2003', code: 'SUP-2003', name: '精工制动科技', region: '西南 · 成都', meta: '制动专供 · 现结' },
    { id: 'SUP-2004', code: 'SUP-2004', name: '远景照明光电', region: '华北 · 天津', meta: '灯具电装 · 月结30天' },
  ],
  warehouse: [
    { id: 'WH-EC01', code: 'WH-EC01', name: '华东总仓', region: '江苏昆山', meta: '江苏昆山 · 主分拨' },
    { id: 'WH-SC02', code: 'WH-SC02', name: '华南保税仓', region: '广东深圳', meta: '广东深圳 · 保税' },
    { id: 'WH-SW03', code: 'WH-SW03', name: '西南分拨仓', region: '四川成都', meta: '四川成都 · 区域仓' },
    { id: 'WH-SH04', code: 'WH-SH04', name: '上海直营仓', region: '上海嘉定', meta: '上海嘉定 · 前置仓' },
  ],
};

function buildInventoryRows() {
  const skus = [
    ['BRK-902', '陶瓷制动片总成', '制动系统', 285],
    ['FLT-410', '全合成机滤套装', '油品滤清', 148],
    ['SHK-312', '前桥液压减震器', '底盘悬挂', 390],
    ['ALT-774', '12V 高效发电机', '电机电装', 690],
    ['LED-550', '矩阵前照灯模组', '车身灯具', 540],
    ['HUB-219', '轮毂轴承单元', '底盘悬挂', 210],
    ['OIL-053', '0W-40 全合成机油 4L', '油品滤清', 265],
    ['BAT-880', 'AGM 启停蓄电池', '电机电装', 580],
    ['WIP-112', '无骨硅胶雨刮对装', '易损养护', 96],
  ];
  const whs = ['华东总仓', '华南保税仓', '西南分拨仓', '上海直营仓'];
  const whCodeMap = {
    '华东总仓': 'WH-EC01',
    '华南保税仓': 'WH-SC02',
    '西南分拨仓': 'WH-SW03',
    '上海直营仓': 'WH-SH04',
  };
  const sups = [
    ['SUP-2001', '博世汽车售后'],
    ['SUP-2002', '恒泰零部件供应'],
    ['SUP-2009', '恒泰零部件供应'],
    ['SUP-2003', '精工制动科技'],
    ['SUP-2004', '远景照明光电'],
  ];
  const stockStatuses = ['正常', '低库存', '缺货', '待检'];
  const explicitLastInDates = [
    '2026-04-02', '2026-04-05', '2026-04-08', '2026-04-12', '2026-04-15', '2026-04-18',
    '2026-04-21', '2026-04-24', '2026-04-27', '2026-04-29', '2026-04-30', '2026-03-31',
    '2026-02-28', '2026-03-14', '2026-03-22', '2026-04-29', '2026-04-30', '2026-04-11',
  ];

  const rows = [];
  for (let i = 1; i <= 36; i++) {
    const idx = i - 1;
    const sku = skus[idx % skus.length];
    const sup = sups[idx % sups.length];
    const wh = (i === 7 || i === 19 || i === 31) ? '' : whs[idx % whs.length];
    const lastInDate = explicitLastInDates[idx % explicitLastInDates.length];
    const lastAuditDate = shiftIsoDate(lastInDate, 1);
    const expiryDate = shiftIsoDate(lastInDate, 90);

    // Deterministic stockAgeDays: 5 rows with exact 0, plus explicit 10, 20, 30, and 2 nulls
    let stockAgeDays;
    if (i === 1 || i === 9 || i === 17 || i === 25 || i === 33) stockAgeDays = 0;
    else if (i === 2 || i === 14) stockAgeDays = 10;
    else if (i === 3 || i === 22) stockAgeDays = 20;
    else if (i === 4) stockAgeDays = 30;
    else if (i === 12 || i === 28) stockAgeDays = null;
    else stockAgeDays = ((idx * 11) % 75) + 3;

    // Deterministic availableQty: 4 rows with exact 0, plus 10, 20, and 1 null
    const safetyStock = 25 + ((idx % 4) * 15);
    let availableQty;
    if (i === 5 || i === 15 || i === 24 || i === 35) availableQty = 0;
    else if (i === 6 || i === 18) availableQty = 10;
    else if (i === 8 || i === 29) availableQty = 20;
    else if (i === 20) availableQty = null;
    else availableQty = 18 + ((idx * 17) % 160);

    let stockStatus = stockStatuses[idx % stockStatuses.length];
    if (availableQty === 0) stockStatus = '缺货';
    else if (availableQty === null) stockStatus = '待检';
    else if (availableQty < safetyStock) stockStatus = '低库存';
    else if (i === 11 || i === 27) stockStatus = ''; // undefined status test rows

    const frozenStatus = i % 4 === 0 ? '已冻结' : '未冻结';
    const unitCost = sku[3];
    const inventoryValue = availableQty === null ? null : Math.round(availableQty * unitCost * 100) / 100;
    const hh = (lastInDate === '2026-04-29' || lastInDate === '2026-04-30')
      ? '21'
      : String(8 + (idx % 12)).padStart(2, '0');
    const mm = (lastInDate === '2026-04-29' || lastInDate === '2026-04-30')
      ? '45'
      : String((idx * 13) % 60).padStart(2, '0');

    rows.push({
      id: 1000 + i,
      skuCode: `${sku[0]}-${String(i).padStart(2, '0')}`,
      skuName: sku[1],
      category: sku[2],
      barcode: '69288040' + String(10000 + i * 41),
      warehouse: wh,
      warehouseCode: wh ? whCodeMap[wh] : '',
      binLocation: `${String.fromCharCode(65 + (idx % 4))}-${String(1 + (idx % 12)).padStart(2, '0')}-${1 + (idx % 5)}`,
      supplierId: sup[0],
      supplierName: sup[1],
      lastInDate,
      lastInAt: `${lastInDate} ${hh}:${mm}:00`,
      lastAuditDate,
      lastAuditAt: `${lastAuditDate} 17:30:00`,
      expiryDate,
      expiryAt: `${expiryDate} 23:59:59`,
      availableQty,
      safetyStock,
      stockAgeDays,
      unitCost,
      inventoryValue,
      frozenStatus,
      stockStatus,
      belowSafety: availableQty !== null && availableQty < safetyStock,
      keeper: ['周致远', '林若溪', '苏念安', '陈明远'][idx % 4],
    });
  }
  return rows;
}

export const inventoryQueryConfig = {
  tableKey: 'erp-inventory-query',
  title: '库存查询',
  code: 'ERP · INV-GRID',
  rowKey: 'id',
  columns: [
    { key: 'skuCode', label: 'SKU 编码', customLabel: '', band: '物料标识', type: 'text', width: 120, visible: true, pinned: 'left', sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'skuName', label: '物料名称', customLabel: '', band: '物料标识', type: 'text', width: 164, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'category', label: '物料分类', customLabel: '', band: '物料标识', type: 'text', width: 96, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
    { key: 'warehouse', label: '仓库', customLabel: '', band: '仓位与供应', type: 'text', width: 118, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
    { key: 'binLocation', label: '货位', customLabel: '', band: '仓位与供应', type: 'text', width: 88, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'supplierName', label: '主供应商', customLabel: '', band: '仓位与供应', type: 'text', width: 146, visible: true, pinned: false, sortable: true, groupable: true, mergeable: true, editable: false, codeKey: 'supplierId', printable: true },
    { key: 'lastInDate', label: '最近入库日', customLabel: '', band: '日期与库龄', type: 'text', width: 108, visible: true, pinned: false, sortable: true, groupable: true, mergeable: false, editable: false, printable: true },
    { key: 'stockAgeDays', label: '库龄(天)', customLabel: '', band: '日期与库龄', type: 'number', format: 'n0', width: 88, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, isInt: true, printable: true },
    { key: 'availableQty', label: '可用库存', customLabel: '', band: '库存与货值', type: 'number', format: 'n0', width: 92, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, isInt: true, printable: true },
    { key: 'safetyStock', label: '安全库存', customLabel: '', band: '库存与货值', type: 'number', format: 'n0', width: 92, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, isInt: true, printable: true },
    { key: 'inventoryValue', label: '库存货值', customLabel: '', band: '库存与货值', type: 'currency', format: 'c2', width: 118, visible: true, pinned: false, sortable: true, groupable: false, mergeable: false, editable: false, printable: true },
    { key: 'frozenStatus', label: '冻结状态', customLabel: '', band: '库存状态', type: 'text', width: 88, visible: true, pinned: false, sortable: true, groupable: true, mergeable: false, editable: false, printable: true },
    { key: 'stockStatus', label: '库存状态', customLabel: '', band: '库存状态', type: 'text', width: 96, visible: true, pinned: 'right', sortable: true, groupable: true, mergeable: true, editable: false, printable: true },
  ],
  filterSchema: {
    tier: 'full',
    fields: [
      {
        key: 'keyword',
        label: 'SKU / 名称 / 条码 / 货位',
        control: 'text',
        tier: 'minimal',
        fields: ['skuCode', 'skuName', 'barcode', 'binLocation', 'supplierName'],
        operators: ['contains', 'eq', 'starts_with', 'ends_with'],
        defaultOp: 'contains',
        defaultValue: '',
        placeholder: '如 BRK-902 / A-01 / 6928...',
      },
      {
        key: 'stockStatus',
        label: '库存状态',
        control: 'option',
        tier: 'minimal',
        field: 'stockStatus',
        mode: 'multi',
        searchable: true,
        allowUndefined: true,
        options: ['正常', '低库存', '缺货', '待检'],
        allLabel: '全部库存状态',
        defaultValue: [],
      },
      {
        key: 'warehouse',
        label: '仓库（含未分配）',
        control: 'option',
        tier: 'standard',
        field: 'warehouse',
        mode: 'multi',
        searchable: true,
        allowUndefined: true,
        optionsSource: 'warehouse',
        options: ['华东总仓', '华南保税仓', '西南分拨仓', '上海直营仓'],
        allLabel: '全部仓库',
        defaultValue: [],
      },
      {
        key: 'dateRange',
        label: '库存日期筛选',
        control: 'date-range',
        tier: 'standard',
        bases: [
          { key: 'lastInDate', label: '入库日', timestampKey: 'lastInAt' },
          { key: 'lastAuditDate', label: '盘点日', timestampKey: 'lastAuditAt' },
          { key: 'expiryDate', label: '效期日', timestampKey: 'expiryAt' },
        ],
        granularities: ['day', 'month'],
        inclusiveEndOfDay: true,
        defaultBasis: 'lastInDate',
        defaultValue: {
          basis: 'lastInDate',
          granularity: 'day',
          fromOn: true,
          from: '2026-02-01',
          monthFrom: '2026-02',
          toOn: true,
          to: '2026-04-30',
          monthTo: '2026-04',
        },
      },
      {
        key: 'supplierIds',
        label: '主供应商（按 ID）',
        control: 'entity',
        tier: 'full',
        rowValueField: 'supplierId',
        mode: 'multi',
        searchable: true,
        displayField: 'name',
        valueField: 'id',
        columns: [
          { key: 'name', label: '供应商名称' },
          { key: 'id', label: '稳定 ID' },
          { key: 'region', label: '产地 / 结算' },
        ],
        optionsSource: 'supplier',
        allLabel: '全部供应商',
        defaultValue: [],
      },
      {
        key: 'frozenTri',
        label: '已冻结（三态）',
        control: 'tristate',
        tier: 'full',
        field: 'frozenStatus',
        trueValue: '已冻结',
        options: ['all', 'yes', 'no'],
        labels: { all: '全部', yes: '是', no: '否' },
        defaultValue: 'all',
      },
      {
        key: 'belowSafety',
        label: '仅显示低于安全库存',
        control: 'rule-toggle',
        tier: 'full',
        field: 'belowSafety',
        ruleId: 'below_safety_stock',
        defaultValue: false,
      },
      {
        key: 'numeric',
        label: '库存数值比较',
        control: 'numeric',
        tier: 'full',
        fields: [
          { key: 'stockAgeDays', label: '库龄(天)' },
          { key: 'availableQty', label: '可用库存' },
          { key: 'inventoryValue', label: '库存货值' },
        ],
        operators: ['eq', 'gt', 'gte', 'lt', 'lte', 'between'],
        zeroIsValid: true,
        defaultField: 'stockAgeDays',
        defaultOp: 'eq',
        defaultValue: { field: 'stockAgeDays', op: 'eq', val: '', val2: '' },
      },
      {
        key: 'advFilter',
        label: 'FM-23 复合条件',
        control: 'compound-ast',
        tier: 'full',
        logic: ['AND', 'OR'],
        customModalSlot: '#custom-filter-modal',
      },
    ],
  },
  entityCatalogs: INVENTORY_CATALOGS,
  defaultSort: { key: 'lastInDate', dir: 'desc' },
  defaultAggs: {
    stockAgeDays: 'AVG',
    availableQty: 'SUM',
    safetyStock: 'SUM',
    inventoryValue: 'SUM',
  },
  rows: buildInventoryRows(),
};
