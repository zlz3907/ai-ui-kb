# 表格与数据可视化组件库（`components/data-viz/` · 31 套）

本目录收录 **31 套零依赖单文件 Tables & Data-Viz 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **DV-1** | `01-deployment-topology.html` | **软件部署拓扑图**<br>Animated Deployment Topology | `fey-dark-terminal` | 暗色专属 | 云原生架构图、微服务监控、DevOps 发布拓扑 | 贝塞尔流光数据脉冲、正常/高峰/容灾自动切流 |
| **DV-2** | `02-smart-data-table.html` | **高质感智能数据表**<br>Smart Telemetry Data Table | `linear-minimal` | 明暗双态 | 服务发布列表、接口监控台、订单资产明细 | 状态呼吸胶囊筛选、列实时排序 & 内嵌 Sparkline |
| **DV-3** | `03-hardware-resource-monitor.html` | **硬件与 GPU 资源监控面板**<br>Hardware & GPU Resource Monitor | `fey-dark-terminal` | 暗色专属 | 企微内部资源监控、GPU 算力巡检、服务器 CPU/内存/磁盘告警 | 多节点切换（GPU/应用/存储）、实时采样热力分段条 |
| **DV-4** | `04-editable-matrix-table.html` | **行内编辑与分组透视数据表**<br>Inline-Editable Matrix Table | `linear-minimal` | 明暗双态 | ERP 预算明细、财务报价单、项目多维表 | 点击金额直接行内编辑重算汇总、状态胶囊点击循环切换 |
| **DV-5** | `05-erp-master-detail-table.html` | **ERP 高密度批处理与审批数据表**<br>ERP Master-Detail Batch Table | `linear-minimal` | 明暗双态 | ERP 项目台账、预算执行审批、信息密集型中后台 | 紧凑/舒适行密度切换、多选底部悬浮批量浮条 |
| **DV-6** | `06-tree-grid-hierarchy-table.html` | **树形层级展开预算汇总表（Tree-Grid）**<br>Tree-Grid Hierarchy Table | `linear-minimal` | 明暗双态 | 集团多级预算编制、部门-项目-任务成本归集、ERP 物料清单 BOM | 多层级树节点折叠与展开、全部展开/折叠与层级深度切换 |
| **DV-7** | `07-sticky-financial-ledger.html` | **固定首列高密度财务对账单（Financial Ledger）**<br>Sticky Financial Ledger | `swiss-editorial` | 明暗双态 | 企业财资流水对账、银行回单核销台、清结算借贷明细账 | 首列凭证号横向滚动粘滞固定、逐笔勾稽核销与全选待核销 |
| **DV-8** | `08-spec-diff-comparison-matrix.html` | **多方案差异高亮对比矩阵**<br>Spec Diff Comparison Matrix | `linear-minimal` | 明暗双态 | SaaS 版本与价格权益对比、AI 模型规格参数评测表、硬件配置单横评 | 仅看差异项开关动态过滤相同参数并高亮差异行、按月/按年计费周期实时切换价格 |
| **DV-9** | `09-conversion-funnel-chart.html` | **多阶段转化漏斗与流失归因图**<br>Conversion Funnel & Drop-off Attribution | `stripe-fintech` | 明暗双态 | SaaS 注册付费转化分析、电商加购下单漏斗、销售商机推进阶段诊断 | 全渠道/官网/直销渠道实时切换重绘漏斗、点击或悬停任意阶段查看精确流失归因构成 |
| **DV-10** | `10-cohort-retention-heatmap.html` | **留存同期群热力矩阵表（Cohort Retention）**<br>Cohort Retention Heatmap | `linear-minimal` | 明暗双态 | SaaS 月度用户留存追踪、净金额留存 NDR / 扩张分析、付费会员复购同期群 | 留存率与金额 NDR 双指标切换重着色、悬停或点击热力格高亮行列并联动底部检视栏 |
| **DV-11** | `11-radar-capability-chart.html` | **多维能力评估雷达对比图（Radar SVG）**<br>Radar Capability Comparison Chart | `braun-industrial` | 明暗双态 | 大模型六维基准横评、团队或个人能力画像评估、产品多维竞争力对比 | 六轴几何 SVG 雷达与可切换系列图层叠加、点击或悬停任意维度顶点检视双方案分差 |
| **DV-12** | `12-sankey-flow-allocation.html` | **资金与流量流向桑基图（Sankey SVG）**<br>Sankey Flow Allocation Diagram | `swiss-editorial` | 明暗双态 | 财报营收-成本-利润流向拆解、预算跨部门资金划拨、能源/算力分配拓扑 | 三列动态 Bézier 缎带 SVG 自动等比布局、点击或悬停任意节点高亮上下游连通流向并弱化无关路径 |
| **DV-13** | `13-gantt-project-timeline.html` | **高质感项目里程碑甘特排期图（Gantt）**<br>Gantt Project Milestone Timeline | `linear-minimal` | 明暗双态 | 研发版本迭代排期、大型客户交付里程碑追踪、市场活动倒排计划 | 全部/进行中/风险状态胶囊实时过滤、TODAY 今日垂直红线与菱形里程碑标记 |
| **DV-14** | `14-live-ansi-log-viewer.html` | **终端级实时日志流检视器（Log Stream）**<br>Live ANSI Log Stream Viewer | `fey-dark-terminal` | 暗色专属 | CI/CD 构建部署实时输出、微服务 Kubernetes 容器日志排障、AI Agent 工具调用追踪流 | ALL/INFO/WARN/ERROR 级别胶囊实时计数与过滤、关键词实时检索并高亮匹配片段 |
| **DV-15** | `15-bullet-target-gauge-strip.html` | **Stephen Few 目标子弹图与达标仪组（Bullet Charts）**<br>Stephen Few Bullet Target Charts | `braun-industrial` | 明暗双态 | 高管经营驾驶舱 KPI 达标、OKR 季度核心指标进度监控、销售大区业绩目标对照 | Q3 实绩与 Q4 冲刺双季度情景一键切换、点击任意子弹图行检视目标差额与负责人明细 |
| **DV-16** | `16-treemap-proportional-blocks.html` | **矩形树图与资源占比色块阵（Treemap）**<br>Proportional Treemap Blocks | `swiss-editorial` | 明暗双态 | 云资源 FinOps 成本结构分析、区域/行业营收占比全景、存储磁盘空间占用分布 | 云成本与区域营收双数据集切换重排比例矩形、点击任意色块展示右侧精细子项拆解与环比 |
| **DV-17** | `17-candlestick-ohlc-chart.html` | **金融 K 线 OHLC 与成交量十字光标图**<br>Candlestick OHLC & Volume Crosshair Chart | `linear-minimal` | 明暗双态 | 股票与加密资产交易终端、量化策略回测价格与量能复盘、商品期货日内波段与均线监控 | 悬停或点击任意 K 线触发十字光标并刷新顶部 OHLC/成交量等宽读数、切换 1D / 1W / 1M 时间周期重绘完整蜡烛与量能柱 |
| **DV-18** | `18-boxplot-distribution-chart.html` | **统计箱线图与分位分布对比**<br>Boxplot Percentile Distribution Chart | `swiss-editorial` | 明暗双态 | 微服务接口延迟分布与长尾排查、大区履约时效四分位对比、A/B 实验数值分布偏态分析 | 点击任意分组箱体高亮并检视 Min/Q1/Median/Q3/Max 精确分位读数、切换 API 延迟与响应载荷两组数据集 |
| **DV-19** | `19-stacked-area-breakdown.html` | **堆叠面积图与 100% 占比切换**<br>Stacked Area & 100% Normalized Breakdown | `linear-minimal` | 明暗双态 | 增长获客多渠道流量结构复盘、SaaS 多产品线 ARR 构成趋势、云成本按业务线月度分摊监控 | 在绝对值（Absolute）与 100% 占比模式间切换重算坐标系与面积层、点击底部图例胶囊独立隔离或开关单个渠道系列 |
| **DV-20** | `20-telemetry-arc-gauge-cluster.html` | **工业级弧形遥测仪表组**<br>Industrial Telemetry Arc Gauge Cluster | `braun-industrial` | 明暗双态 | 基础设施节点硬件遥测看板、工业物联网设备负载告警面板、高并发压测期间资源红线监控 | 切换 Normal / Peak / Burst 三档负载预设平滑驱动指针与弧轨动画、点击随机扰动按钮模拟实时抖动采样 |
| **DV-21** | `21-region-bubble-geo-map.html` | **极简几何网格区域气泡分布图**<br>Minimalist Geometric Grid Regional Bubble Map | `apple-bento` | 明暗双态 | 全国五大区销售业绩空间总览、跨境与国内分仓订单密度监控、高管经营周报大区下钻看板 | 点击地图气泡或大区标签下钻检视营收、订单、增速与重点城市构成、切换 营收 / 订单 / 同比 三维度实时重算气泡比例尺 |
| **DV-22** | `22-correlation-matrix-grid.html` | **多因子相关性系数热力矩阵**<br>Multi-Factor Pearson Correlation Matrix | `swiss-editorial` | 明暗双态 | 增长归因与产品核心指标相关性分析、机器学习特征共线性诊断矩阵、量化多因子组合去重与风险暴露评估 | 点击任意矩阵单元格检视精确 r 值、R² 解释度与迷你散点分布预览、一键过滤强相关因子对（\|r\| ≥ 0.60）聚焦关键因果线索 |
| **DV-23** | `23-sparkline-metrics-wall.html` | **高密度迷你趋势指标墙**<br>High-Density KPI Sparkline Metrics Wall | `linear-minimal` | 明暗双态 | SaaS 创始人早报核心健康度指标墙、SRE 值班大屏多指标同步趋势扫视、增长与转化关键指标多周期对照 | 顶部 24H / 7D / 30D 同步切换全部 6 张卡片的走势曲线与涨跌徽章、在任意迷你曲线上滑动或点击实时检视逐点读数、峰值与谷值 |
| **DV-24** | `24-latency-histogram-buckets.html` | **接口耗时分布直方图与 SLA 门禁线**<br>Latency Histogram Buckets & SLA Gate Line | `braun-industrial` | 明暗双态 | 微服务接口 SLO / SLA 门禁评估、网关分桶耗时直方图与长尾定位、AI 推理延迟合规率实时测算 | 拖动 SLA 门禁滑块实时移动虚线标尺并重算合规率与超时请求数、切换三大核心接口分桶分布（Checkout / Search / Infer） |
| **DV-25** | `25-power-grid-group-summary.html` | **现代 ERP 拖拽分组与动态汇总超级表**<br>Power Grid — Drag Grouping, Merge & Dynamic Summary | `linear-minimal` | 明暗双态 | ERP 销售与调拨明细超级表、多级分组小计与动态聚合指标切换、财务与库房多状态对账与行内改数 | 拖拽列头至分组栏或通过列菜单实现 0-2 级嵌套分组与顺序重排、点击小计与总计单元格循环切换 SUM / AVG / COUNT / MAX / MIN / NONE |
| **DV-26** | `26-compact-account-category-tree.html` | **高密度紧凑型分类与会计科目树**<br>Compact Accounting & Category Tree | `linear-minimal` | 明暗双态 | 财务总账会计科目树与余额汇总、ERP 商品与工业配件多级类目管理、多维度成本中心与预算科目批量勾选 | 切换会计科目 (COA) 与商品配件分类两套真实业务数据集、切换 28px 紧凑 / 24px 超密行高及 L1 / L2 / 全展 / 全折层级控制 |
| **DV-27** | `27-server-fleet-monitor-cards.html` | **服务器机群多风格监控墙（示波器 / 刀片机柜 / 瑞士双环）**<br>Multi-Style Server Fleet Monitor (Oscilloscope, Blade Rack & Swiss Ring) | `linear-minimal` | 明暗双态 | 几十台以上多云多租户服务器机群可视化巡检墙、一键切换示波器 / 硬件刀片机柜 / 瑞士精密双环 / 极密列表 4 种视图风格、四态运维语义色（正常绿 / 警告橙 / 告警红 / 关机灰）与网络双蓝上下行镜像 | 在组件内一键切换「示波器 / 刀片机柜 / 瑞士双环 / 列表」四种监控风格、按所属公司、云服务商、四态健康状态（含关机）与主机/挂载/软件关键词筛选 |
| **DV-28** | `28-dual-axis-combo-chart.html` | **双轴组合图（柱状营收 + 折线同比）**<br>Dual-Axis Bar & Line Combo Chart | `linear-minimal` | 明暗双态 | 高管月度/季度营收与增速复盘、BI 经营分析柱线组合双轴报表、财务预算达成与同比环比看板 | 月度与季度双周期切换，支持同比/环比折线指标切换、可一键显隐预算目标虚线基准线与各数据序列图例 |
| **DV-29** | `29-drilldown-donut-breakdown.html` | **可钻取环形分布图（Donut Breakdown）**<br>Drilldown Donut Breakdown Chart | `swiss-editorial` | 明暗双态 | 集团业务线收入结构占比下钻、云资源成本分类逐级拆解、渠道转化与客户分层分布面板 | 点击或键盘 Enter/Space 钻取环形扇区与明细行至二级构成、面包屑与返回总览按钮即时回溯上层结构 |
| **DV-30** | `30-regional-breakdown-bar-card.html` | **大区业绩排行与占比分布卡片**<br>Regional Breakdown & Share Ranking Card | `stripe-fintech` | 明暗双态 | 经营分析驾驶舱大区业绩排行、SaaS 区域销售份额占比与下钻对比、多市场（国内 / 亚太）营收与客户数切换卡 | 切换「中国大区 / 亚太海外」与「营收金额 / 活跃客户数」实时重绘堆叠占比条、点击顶部占比条任意分段或排行行联动刷新右侧下钻详情 |
| **DV-31** | `31-sla-error-budget-burn-card.html` | **SLO 错误预算消耗与燃尽卡**<br>SLO Error Budget & Burn-Rate Card | `braun-industrial` | 明暗双态 | SRE 与平台工程团队的月度 SLO 错误预算监控、CI/CD 发布门禁与燃尽率超标自动冻结策略看板、关键业务服务 1h / 6h / 24h 多窗口告警倍率追踪 | 在支付核心网关、统一认证 SSO 与报表查询集群三个服务间切换、实时刷新剩余预算百分比、可用错误分钟数与状态标签 |
