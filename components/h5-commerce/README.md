# 商业计费与交易履约组件库（H5 Commerce & Billing · CM-1..CM-14）

本目录收录 **14 套零依赖单文件商业与交易 UI 交互范本**（`CM-1` ~ `CM-14`），覆盖 B2B SaaS 实时报价、订阅按天折算、多渠道收银台、履约物流追踪、多币种资金换汇、瑞士风电子发票、扣款账户库、按量阶梯费率、嵌入式购物袋、退款争议仲裁、License 密钥绑定、优惠券叠算引擎、A4 打印单据与多维 SKU 规格矩阵。

> 所有组件均原生支持 **Light / Dark 双主题**（`?theme=dark` 及 `postMessage`）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并在 320px/373px 窄屏下零横向溢出。

---

## 组件索引矩阵（Scenario Selection Matrix）

| 编号 | 文件名 | 组件名称 | 视觉调性 | 最佳适用业务场景 | 核心交互能力 |
| --- | --- | --- | --- | --- | --- |
| **CM-1** | `01-seat-pricing-calculator.html` | **席位与阶梯用量实时报价计算器**<br>Seat & Volume Pricing Calculator | Clean Linear | B2B SaaS 订阅页、团队席位弹性报价 | 月付/年付（-20%）切换、5–200 席位滑块阶梯折扣、增值开关、报价摘要复制 |
| **CM-2** | `02-plan-upgrade-proration.html` | **套餐升级按天折算账单对比卡**<br>Plan Upgrade Proration Card | Stripe Ledger | 订阅周期中途升配、差价与未用余额透明核算 | Pro → Enterprise/Enterprise+ 切换、剩余天数滑块、按日抵扣与今日净付计算 |
| **CM-3** | `03-enterprise-checkout-summary.html` | **Stripe 风格收银台与税费明细**<br>Enterprise Checkout Summary | Stripe Checkout | 高客单 B2B 在线结账、多渠道支付与税费核销 | 银行卡/支付宝/对公电汇切换、`SAVE20` 优惠码核销、增值税开关、收据回执 |
| **CM-4** | `04-order-fulfillment-tracker.html` | **履约与物流全链路状态追踪卡**<br>Order Fulfillment Tracker | Apple Logistics | 电商订单详情、硬件交付与跨境清关节点追踪 | 4 阶段状态步进条、2 笔样本运单切换、运单号一键复制、时间戳轨迹折叠展开 |
| **CM-5** | `05-multi-currency-wallet-strip.html` | **多币种企业钱包与即期换汇条**<br>Multi-Currency Wallet & FX Strip | Fintech Mercury | 跨境资金池管理、多币种余额与即期锁汇兑换 | CNY/USD/EUR/HKD 四币种余额卡、双向即期换汇与透明点差、实时扣增余额 |
| **CM-6** | `06-tax-invoice-preview-card.html` | **瑞士印刷风电子发票预览卡**<br>Swiss Tax Invoice Preview Card | Swiss Editorial | 企业财务中心发票抬头核对与正式商业单据预览 | 个人普票 / 企业增值税专票抬头切换、等宽表格汇总、打印/PDF 下载反馈 |
| **CM-7** | `07-payment-method-vault.html` | **支付方式与默认扣款账户管理卡**<br>Payment Method Vault | Apple Vault | 订阅自动续费账户管理、信用卡与银行户绑定 | 脱敏卡号列表、设为默认切换、安全二次确认移除、行内新增卡表单与格式化校验 |
| **CM-8** | `08-usage-tiered-rate-card.html` | **按量阶梯单价透明费率表**<br>Graduated Usage Tiered Rate Card | Vercel Metered | API 调用、Token、流量等超额累进按量计费试算 | 0–5M 调用量滑块与预设、逐档点亮累进阶梯进度条、实时综合千次单价（Blended） |
| **CM-9** | `09-slide-cart-drawer-widget.html` | **轻量嵌入式购物车与满减进度条**<br>Slide Cart Drawer Widget | Nordic Commerce | DTC 品牌电商抽屉购物袋、包邮与满减凑单激励 | `+/-` 数量步进、包邮（¥299）与 9 折（¥699）双门槛进度条、移除商品 Undo 撤回 |
| **CM-10** | `10-refund-dispute-resolver.html` | **退款与争议处理仲裁工作卡**<br>Refund & Dispute Resolver | Stripe Radar | 商家售后退款审批、风控拒付争议举证与仲裁 | 全额/部分退款上限校验、争议原因标签、举证附件勾选、批准/升级风控状态机 |
| **CM-11** | `11-license-key-activation.html` | **软件 License 密钥激活与设备绑定卡**<br>License Key Activation Card | Raycast Dev | 桌面软件/开发工具离线授权密钥与终端席位管理 | 脱敏/明文切换与密钥复制、`3 / 5` 分段席位计、终端解绑（Revoke）与模拟激活 |
| **CM-12** | `12-promo-voucher-selector.html` | **优惠券叠算与核销选择器**<br>Promo Voucher Selector | Clean Commerce | 结算页卡券组合核销、互斥规则说明与最优折扣求解 | 可叠加与互斥专享券冲突处理、未达门槛差额提示、一键自动匹配最大净省组合 |
| **CM-13** | `13-printable-a4-invoice-sheet.html` | **单据与发票 A4 打印预览布局**<br>Printable A4 Invoice & Document Sheet | Swiss Editorial | ERP 财务结算单打印、B2B 报价单 PDF 预览 | 结算单/报价单双模板、电子签章开关、缩放预览与真实 `@media print` 规则 |
| **CM-14** | `14-sku-variant-matrix-selector.html` | **电商商品 SKU 多维规格矩阵选择器**<br>E-Commerce SKU Variant Matrix Selector | Clean Commerce | 硬件数码电商商品详情页、多规格采购配置台 | 颜色/容量/保修多维联动、缺货禁选、动态着色 SVG 预览与总价加购栏 |

---

## 快速选型建议

- **SaaS 订阅与增购链路**：`CM-1`（报价试算）→ `CM-2`（中途升级折算）→ `CM-3`（收银台）→ `CM-7`（扣款卡库）
- **API / AI 按量计费链路**：`CM-8`（阶梯费率试算）→ `CM-6`（瑞士风发票）→ `CM-5`（多币种回款换汇）
- **实体电商与售后履约链路**：`CM-9`（购物袋）→ `CM-12`（卡券叠算）→ `CM-4`（物流履约）→ `CM-10`（退款争议仲裁）
- **买断制桌面与开发者软件**：`CM-3`（收银台）→ `CM-11`（License 密钥与设备绑定）
