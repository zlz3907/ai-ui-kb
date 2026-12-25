# 表单与日期输入组件库（`components/h5-forms/` · 27 套）

本目录收录 **27 套零依赖单文件 Forms & Date Pickers 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **FM-1** | `01-floating-motion-form.html` | **呼吸感微交互表单**<br>Tactile Floating-Label Form | `linear-minimal` | 明暗双态 | 发布配置表单、登录注册、AI 任务创建 | 浮动标签聚焦光环、错误轻抖动 / 合法弹性绿勾 |
| **FM-2** | `02-smart-combobox-tags.html` | **多选标签检索器与结构化筛选条**<br>Smart Filter Combobox & Tags | `linear-minimal` | 明暗双态 | ERP 高级条件筛选、BI 看板维度组合、多选标签新建与管理 | 多选彩色圆点标签与模糊检索、键盘 ↑/↓/Enter/Backspace 全控 |
| **FM-3** | `03-tactile-inputs-textarea.html` | **精密输入框、文本域与 OTP 套件**<br>Precision Inputs, Textarea & OTP | `linear-minimal` | 明暗双态 | 财务金额录入、审批备注 Textarea、6 位 OTP 安全验证 | 币种切换 + 千分位实时格式化、环形字数进度条自增 Textarea |
| **FM-4** | `04-choice-cards-radio-checkbox.html` | **单选卡片、全选复选组与拖拽上传**<br>Radio Cards, Checkbox, Select & Upload | `linear-minimal` | 明暗双态 | 规格单选卡片、权限全选/半选复选树、定制下拉 Select | 高质感卡片式 Radio 选型、三态全选/半选 Checkbox 组 |
| **FM-5** | `05-precision-date-range-picker.html` | **快捷区间与跨年/跨月日期范围选择器**<br>Precision Date & Month Range Picker | `linear-minimal` | 明暗双态 | BI 统计时间跨度、ERP 单据日期区间筛选、财务跨月/跨年结账周期 | 日范围/月范围双模式切换、顶栏直输 YYYY-MM-DD 与快捷键确认 |
| **FM-6** | `06-inline-edit-fields.html` | **行内双击即改与自动保存字段组**<br>Inline Edit-in-Place Field | `linear-minimal` | 明暗双态 | 工单详情页即时修改、Notion/Linear 文档属性栏、CRM 客户档案无保存按钮编辑 | 单击或双击标题直接进入行内编辑、Enter 提交 / Esc 撤销当前输入 |
| **FM-7** | `07-masked-card-bank-input.html` | **银行卡/税号智能分段掩码输入框**<br>Masked Card & Tax ID Input | `stripe-fintech` | 明暗双态 | SaaS 订阅收银台绑卡、企业开票抬头与税号录入、财务打款银行账号核验 | 实时 4-4-4-4 分段格式化与光标位置保持、自动识别 Visa / Mastercard / 银联卡组织徽标 |
| **FM-8** | `08-intl-phone-input.html` | **国际区号检索与手机格式化输入**<br>International Phone Input | `linear-minimal` | 明暗双态 | 全球化 SaaS 注册与短信登录、出海电商收货人手机号录入、CRM 跨国联系人表单 | 可搜索国际区号弹窗（支持中英文名与数字区号模糊匹配）、按国家自动切换号段分组格式化（3-4-4 / 3-3-4 / 4-4） |
| **FM-9** | `09-color-token-picker.html` | **设计变量色彩与透明滑块选择器**<br>Design Color Token Picker | `swiss-editorial` | 明暗双态 | 设计系统主题色配置面板、低代码/BI 图表系列配色器、企业品牌定制与白标后台 | 精选 W3C 语义色板一键切换、HSL 色相、饱和度/明度与透明度三轴平滑滑块 |
| **FM-10** | `10-cron-schedule-builder.html` | **可视化定时任务与 Cron 表达式构建器**<br>Visual Cron Schedule Builder | `braun-industrial` | 明暗双态 | BI 报表定时邮件推送、数据同步与 ETL 调度配置、自动化巡检与备份任务 | 预设周期一键切换（每日/工作日/每小时/每月）、星期胶囊多选与小时/分钟步进调节 |
| **FM-11** | `11-mention-slash-composer.html` | **@成员 与 /指令 智能提及编辑器**<br>Mention & Slash Command Composer | `linear-minimal` | 明暗双态 | 企微/钉钉 AI 助手对话输入框、协作评论区 @同事 派单、Notion/Linear 斜杠指令快捷插入 | 输入 @ 唤起悬浮成员检索面板、输入 / 唤起斜杠工作流指令面板 |
| **FM-12** | `12-multi-step-wizard-form.html` | **多步骤分步引导表单（Wizard）**<br>Multi-step Wizard Form | `linear-minimal` | 明暗双态 | 云资源/项目初始化向导、企业入驻与开户审核流程、复杂 SaaS 工作空间配置 | 顶部平滑进度条与可回溯步骤状态指示、每步独立字段校验与错误轻提示 |
| **FM-13** | `13-signature-stamp-pad.html` | **手写电子签批与公章核验画板**<br>Signature & Audit Stamp Pad | `swiss-editorial` | 明暗双态 | OA/企微合同与报销单签批、物流签收与现场验收确认、医疗/金融知情同意书电子签名 | 鼠标与触控屏平滑贝塞尔手写签批画布（高分屏适配）、三色笔墨与细/中/粗笔锋实时切换 |
| **FM-14** | `14-cascader-region-picker.html` | **多级联级行政/组织架构选择器**<br>Cascader Region & Org Picker | `linear-minimal` | 明暗双态 | ERP 门店与大区归属选择、企微组织架构部门下钻、省市区三级行政地址联动 | 大区→城市→部门三级级联选择（宽屏三列联动，窄屏自动切为面包屑层级下钻）、全局路径模糊搜索并一键跳转定位 |
| **FM-15** | `15-time-slot-booking-grid.html` | **会议室与排班时段矩阵选择器**<br>Time Slot Booking Matrix | `linear-minimal` | 明暗双态 | 企业会议室与工位预约、顾问/医生 1v1 档期预约（Cal.com 风格）、客服与值班班次排班 | 五日日期胶囊条与余量点状态联动、30 分钟粒度时段矩阵（支持单选或连选多个连续时段） |
| **FM-16** | `16-kv-url-slug-builder.html` | **URL Slug 前缀输入与动态键值参数构造器**<br>URL Slug & Key-Value Builder | `linear-minimal` | 明暗双态 | API 网关与 Webhook 地址配置、CMS 文章自定义短链 Slug 编辑、埋点 UTM 参数与营销链接生成器 | 固定域名前缀拼接与输入自动规范化为小写 kebab-case Slug、动态增删 Key-Value 参数行并支持单行启用/禁用开关 |
| **FM-17** | `17-dual-list-transfer-picker.html` | **双向穿梭权限与字段选择器**<br>Dual-List Transfer Picker | `linear-minimal` | 明暗双态 | 后台 RBAC 角色权限项批量分配、ERP/BI 报表自定义导出列顺序配置、数据同步任务字段映射挑选 | 左右双面板独立关键词过滤与全选当前列表、单向/全量穿梭按钮与双击条目快速移动 |
| **FM-18** | `18-timezone-datetime-picker.html` | **跨时区日期时间联动选择器**<br>Timezone-Aware Datetime Picker | `stripe-fintech` | 明暗双态 | 跨国团队视频会议时间协同排期、SaaS 全球多区域灰度发布窗口设定、国际航班与跨境物流节点时间核对 | 日期、时间与基准 IANA 时区三向联动并自动处理夏令时、实时并排展示上海、UTC、纽约、伦敦四个时区的本地时间与跨日标记 |
| **FM-19** | `19-visual-rule-query-builder.html` | **AND/OR 条件规则查询构造器**<br>Visual Rule & Query Builder | `linear-minimal` | 明暗双态 | 金融反欺诈与交易风控规则编排、CDP/CRM 营销人群多条件圈选、自动化工单路由与告警触发策略 | 一键切换 AND（满足全部）/ OR（满足任一）逻辑组合关系、动态增删与复制规则行，操作符和值控件随字段类型自动切换 |
| **FM-20** | `20-image-aspect-crop-frame.html` | **图片比例裁剪与缩放预览框**<br>Image Aspect Crop & Zoom Frame | `braun-industrial` | 明暗双态 | 用户头像与品牌 Logo 1:1 居中裁剪、官网 Banner 与文章封面 16:9 / 4:3 适配、电商 SKU 竖版卡片 3:4 构图预览 | 支持 1:1 / 16:9 / 4:3 / 3:4 比例预设即时切换裁剪框尺寸、支持画布指针拖拽平移，以及缩放滑块与 -45°~+45° 旋转纠偏 |
| **FM-21** | `21-smart-address-autocomplete.html` | **智能粘贴解析地址表单**<br>Smart Paste Address Parser | `apple-bento` | 明暗双态 | 快递寄件与电子面单智能识别录单、电商结算页一键粘贴收货人完整信息、企业开票与合同纸质件邮寄地址填写 | 粘贴或点击 3 组真实示例文本，即时拆解姓名、手机号、省/市/区、街道门牌与邮编、自动为每个识别字段标注置信度标签并触发柔和绿框高亮反馈 |
| **FM-22** | `22-kyc-identity-stepper-form.html` | **金融级实名合规校验步进表单**<br>Financial KYC Identity Stepper | `stripe-fintech` | 明暗双态 | B2B 支付与清算商户 KYB 进件认证、个人金融账户实名开户与风控核验、电子签章与发票抬头企业主体资质校验 | 3 步式合规向导（主体信息 / 证件格式校验 / 核验回执）支持回退修改、内置 GB 32100-2015 统一社会信用代码 Mod-31 与 GB 11643-1999 身份证 Mod 11-2 实时校验算法 |
| **FM-23** | `23-tree-filter-editor-builder.html` | **树状嵌套高级筛选编辑器（Filter Editor）**<br>Tree Visual Filter Editor (16 Operators) | `linear-minimal` | 明暗双态 | ERP 单据多条件组合高级筛选器、风控与财务审计规则树编排、多字段区间/枚举/空值混合条件查询 | 点击彩色药丸切换逻辑组（And/Or/Not And/Not Or）、字段与 16 种企业级运算符、在任意分组节点递归添加条件行或嵌套子条件组，支持单行/整组删除与预设模板切换 |
| **FM-24** | `24-multi-file-queue-uploader.html` | **多文件队列上传与断点重试管理器**<br>Multi-File Queue Uploader | `linear-minimal` | 明暗双态 | 中后台附件与合同资料批量上传、AI 知识库文档批量入库队列、媒体资产与大文件断点续传管理 | 拖拽区域与真实多文件选择器，支持一键模拟入队体验、同步展示已完成、上传中、失败重试与等待中四态队列 |
| **FM-25** | `25-keyboard-shortcut-recorder-field.html` | **快捷键录制与冲突检测表单控件**<br>Keyboard Shortcut Recorder & Conflict Field | `linear-minimal` | 明暗双态 | SaaS 偏好设置键盘快捷键自定义录制、IDE / 效率工具跨平台（macOS / Windows）键帽切换、全局热键冲突检测与强制覆盖确认 | 切换 macOS / Windows 自动转换 ⌘/⌥ 与 Ctrl/Alt 键帽、点击「录制」后直接按下键盘组合键完成绑定（支持触屏快捷测试按钮） |
| **FM-26** | `26-ip-cidr-allowlist-editor.html` | **IP 与 CIDR 访问白名单编辑器**<br>IP / CIDR Allowlist Rule Editor | `linear-minimal` | 明暗双态 | 企业云控制台与网关管理后台的来源 IP / CIDR 访问控制、API 密钥与数据库实例的允许网段快速增删与启停、安全管理员批量维护办公出口与灾备专线规则 | 输入 IPv4 地址或 CIDR 网段并实时校验段值范围、掩码及重复规则、一键点击快速预设胶囊添加常见出口或灾备网段 |
| **FM-27** | `27-erp-voucher-master-detail-form.html` | **ERP 主从单据录入与表体明细表单**<br>ERP Master-Detail Voucher & Line-Item Entry Form | `linear-minimal` | 明暗双态 | 采购订单主表头字段录入与表体物料明细实时算税、单据草稿/待审核/已审核状态流转与反审核锁定保护、表体行复制、新增、删除及自动生成中文金额大写核对 | 修改表体数量、含税单价或表头税率实时重算每行税额、价税合计与合计栏、点击新增明细行或复制/删除行动态维护采购明细并触发未保存状态提示 |
