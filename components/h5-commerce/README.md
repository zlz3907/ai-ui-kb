# 计费交易与财资组件库（`components/h5-commerce/` · 18 套）

本目录收录 **18 套零依赖单文件 Commerce & Billing 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **CM-1** | `01-seat-pricing-calculator.html` | **席位与阶梯用量实时报价计算器**<br>Seat & Volume Pricing Calculator | `stripe-fintech` | 明暗双态 | B2B SaaS 企业版实时报价页、团队增购席位与增值模块配置器、销售自助生成报价单摘要 | 月付/年付（省20%）一键切换并重算、5–200 席位滑块实时触发阶梯折扣档位 |
| **CM-2** | `02-plan-upgrade-proration.html` | **套餐升级按天折算账单对比卡**<br>Plan Upgrade Proration Card | `stripe-fintech` | 明暗双态 | Pro 升级 Enterprise 实时折算确认弹窗、云资源包中途扩容差价核算、计费中心套餐变更预览 | 切换目标升级档位（Enterprise / Enterprise+）、拖动当前周期剩余天数滑块观察按日折算余额抵扣 |
| **CM-3** | `03-enterprise-checkout-summary.html` | **Stripe 风格收银台与税费明细**<br>Enterprise Checkout Summary | `stripe-fintech` | 明暗双态 | 企业年付订阅在线结账页、支持对公转账/信用卡/支付宝的收银台、含增值税与优惠码核销的结算卡片 | 切换信用卡 / 支付宝 / 对公电汇三种支付方式、输入或点击填入优惠码 SAVE20 实时减免 20% |
| **CM-4** | `04-order-fulfillment-tracker.html` | **履约与物流全链路状态追踪卡**<br>Order Fulfillment Tracker | `apple-bento` | 明暗双态 | 商城订单详情页物流卡片、硬件设备发货与签收全链路追踪、跨境包裹清关节点透明展示 | 在两笔不同履约状态的样本运单间切换、一键复制运单号并反馈成功状态 |
| **CM-5** | `05-multi-currency-wallet-strip.html` | **多币种企业钱包与即期换汇条**<br>Multi-Currency Wallet & FX Strip | `stripe-fintech` | 明暗双态 | 跨境企业多币种资金池总览、供应商付款前即期锁汇兑换、出海 SaaS 全球回款账户切换 | 点击 CNY/USD/EUR/HKD 币种卡快速指定兑出货币、输入换汇金额或一键互换币种，实时计算牌价点差与手续费 |
| **CM-6** | `06-tax-invoice-preview-card.html` | **瑞士印刷风电子发票预览卡**<br>Swiss Tax Invoice Preview Card | `swiss-editorial` | 明暗双态 | B2B 订单开票前抬头与税号核对、个人普票与企业增值税专票实时切换预览、财务单据 PDF 导出与归档印章展示 | 一键切换企业增值税专票 / 个人普通电子发票抬头信息、支持表格窄屏横向安全滚动与精确等宽金额对齐 |
| **CM-7** | `07-payment-method-vault.html` | **支付方式与默认扣款账户管理卡**<br>Payment Method Vault | `apple-bento` | 明暗双态 | 订阅中心自动续费银行卡管理、企业多张对公信用卡与 ACH 账户切换、安全解绑旧卡并新增绑定卡片 | 一键将任意已存卡片或银行户设为默认扣款账户、移除账户时触发行内二次确认防误删（默认主卡受保护） |
| **CM-8** | `08-usage-tiered-rate-card.html` | **按量阶梯单价透明费率表**<br>Graduated Usage Tiered Rate Card | `stripe-fintech` | 明暗双态 | AI API 平台月度调用量阶梯费率试算、云存储/带宽累进计费透明账单预览、开发者定价页互动成本估算器 | 拖动 0–5M API 调用量滑块或点选快捷规模预设、逐档点亮当前命中的超额累进阶梯与消耗占比进度条 |
| **CM-9** | `09-slide-cart-drawer-widget.html` | **轻量嵌入式购物车与满减进度条**<br>Slide Cart Drawer Widget | `stripe-fintech` | 明暗双态 | 品牌电商右侧滑出购物车抽屉、带包邮与满额立减双门槛的凑单进度条、移动端支持误删撤销（Undo）的购物袋 | 商品数量 +/- 步进器实时重算小计与运费、动态双阶段进度条：满 ¥299 免运费 → 满 ¥699 自动享 9 折 |
| **CM-10** | `10-refund-dispute-resolver.html` | **退款与争议处理仲裁工作卡**<br>Refund & Dispute Resolver | `stripe-fintech` | 明暗双态 | 商家后台售后退款金额核定与审批、风控拒付争议举证材料勾选与升级、部分退款校验与审计留痕状态机 | 切换全额退款 / 部分退款，支持实时上限校验与快捷比例填入、选择争议原因标签与勾选提交的电子举证附件 |
| **CM-11** | `11-license-key-activation.html` | **软件 License 密钥激活与设备绑定卡**<br>License Key Activation Card | `fey-dark-terminal` | 明暗双态 | 买断制桌面软件个人中心授权管理、开发工具团队多设备激活与解绑、硬件加密狗 / CI Runner 许可证配额监控 | 脱敏/明文切换 License 密钥并一键复制到剪贴板、实时分段席位用量条（3 / 5）直观反映剩余可激活名额 |
| **CM-12** | `12-promo-voucher-selector.html` | **优惠券叠算与核销选择器**<br>Promo Voucher Selector | `stripe-fintech` | 明暗双态 | 电商结算页卡券弹窗选择器、企业采购满减券与立减券叠算引擎、一键自动匹配最大优惠组合 | 勾选可叠加券自动累加优惠，选中互斥专享券自动排斥冲突项、清晰展示未达门槛不可用券的精确差额说明 |
| **CM-13** | `13-printable-a4-invoice-sheet.html` | **单据与发票 A4 打印预览布局**<br>Printable A4 Invoice & Document Sheet | `swiss-editorial` | 明暗双态 | ERP 财务结算单与对账单打印、B2B 企业报价单 PDF 导出预览、合同附件与电子回执标准化纸面排版 | 结算单与报价单双模板实时切换，支持 CNY / USD 币种切换、支持 6% / 13% / 免税三档税率切换并自动重算税额合计 |
| **CM-14** | `14-sku-variant-matrix-selector.html` | **电商商品 SKU 多维规格矩阵选择器**<br>E-Commerce SKU Variant Matrix Selector | `braun-industrial` | 明暗双态 | 实体硬件与数码电商商品详情页、多规格 SKU 库存联动选型、B2B 边缘算力设备采购配置台 | 阳极氧化铝合金硬件 SVG 支持「正面 / 接口面」双视角切换与随配色实时着色、配色、容量与维保三维组合实时联动 SKU 编码、库存状态、发货时效与总价 |
| **CM-15** | `15-billing-history-invoice-table.html` | **订阅账单记录与发票批量下载**<br>Subscription Billing History & Invoice Table | `stripe-fintech` | 明暗双态 | SaaS 账户计费中心历史账单列表、企业财务年度发票检索与批量打包下载、待结算账单模拟支付与开票抬头管理 | 支持年份、状态胶囊及发票号关键字实时联动筛选、顶部实时统计年度实付总额、已开具发票数与待结算账单 |
| **CM-16** | `16-enterprise-quote-signoff-card.html` | **企业年度报价单与在线签署确认卡**<br>Enterprise Quote-to-Order & Sign-Off Card | `swiss-editorial` | 明暗双态 | B2B SaaS 年度框架报价与采购审批、可选增值服务实时重算未税/增值税/含税总额、客户在线确认签署与签署回执归档 | 勾选或取消「7×24 专属技术支持包」实时重算小计、6% 增值税与合同总额、输入签署人姓名并点击「确认条款并签署」切换至已签署生效态 |
| **CM-17** | `17-credit-topup-auto-recharge-card.html` | **算力点数充值与自动续充卡**<br>Credits Top-Up & Auto-Recharge Card | `stripe-fintech` | 明暗双态 | AI API 平台与云厂商的 Token 算力额度预充值、SaaS 短信、存储或流水线分钟数的自动补量策略、企业账户余额预警阈值与月度封顶控费设置 | 在 4 档算力充值包间切换并实时刷新底部确认金额按钮、开关自动续充规则并在三档触发阈值间点选 |
| **CM-18** | `18-enterprise-seat-addon-checkout-card.html` | **企业席位与增值模块订阅结算卡**<br>Seat & Add-On Subscription Summary Card | `stripe-fintech` | 明暗双态 | B2B SaaS 企业版席位扩容与增值能力按需选购结算、年付折扣与月付灵活切换实时计算节省总额、管理员自助勾选 SSO、客户成功与高并发 API 配额包 | 按月付或年付省 20% 切换实时重算席位单价与总计、通过加减步进或快捷档位调整席位数（5–200 席） |
