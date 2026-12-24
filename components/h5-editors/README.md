# 编辑器与代码画布组件库（`components/h5-editors/` · 17 套）

本目录收录 **17 套零依赖单文件 Editors & Code Canvas 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **ED-1** | `01-markdown-split-editor.html` | **Markdown 实时分栏编辑器**<br>Markdown Split Editor | `linear-minimal` | 明暗双态 | 技术文档与 Wiki 编写、变更日志与公告发布、客服工单与 PR 描述编辑 | 工具栏选区包裹/插入语法、编辑/分栏/预览三态视图切换 |
| **ED-2** | `02-code-block-tabs-diff.html` | **多语言代码块与 Diff 切换器**<br>Code Block Tabs & Diff | `stripe-fintech` | 明暗双态 | API 开发者文档多语言示例、版本迁移 Diff 对比、AI 生成代码审查卡片 | TS/Python/cURL 语言切换、Normal 与 Diff 视图切换 |
| **ED-3** | `03-json-tree-inspector.html` | **JSON 折叠树检视与路径复制器**<br>JSON Tree Inspector | `linear-minimal` | 明暗双态 | API 响应结构调试、Webhook 负载检查、工作流节点字段路径提取 | 嵌套节点逐层折叠展开、关键词实时检索高亮键与值 |
| **ED-4** | `04-sql-query-workbench.html` | **轻量 SQL 查询工作台**<br>SQL Query Workbench | `linear-minimal` | 明暗双态 | BI 自助 SQL 查询、AI 生成 SQL 一键运行验证、运营数据报表抽检 | 预设查询模板切换、点击 Schema 字段芯片插入光标位置 |
| **ED-5** | `05-formula-variable-builder.html` | **公式与变量表达式编排器**<br>Formula & Variable Builder | `swiss-editorial` | 明暗双态 | SaaS 经营指标公式定义、电商/金融费率规则引擎、低代码计算字段配置 | 点击变量与运算符胶囊组装公式、预设业务公式一键切换 |
| **ED-6** | `06-workflow-node-canvas.html` | **极简自动化节点流画布**<br>Workflow Node Canvas | `linear-minimal` | 明暗双态 | 自动化工作流编排、Webhook 过滤与告警配置、AI Agent 串行步骤调试 | 点击节点选中并在检查器编辑属性、SVG 三次贝塞尔曲线连接 |
| **ED-7** | `07-inline-comment-thread.html` | **文档行内批注与解决流**<br>Inline Comment Thread | `swiss-editorial` | 明暗双态 | 产品需求文档协同评审、法务合同逐句批注、博客/稿件审校工作流 | 点击文档高亮锚点切换对应批注线程、表情回应胶囊点击计数 |
| **ED-8** | `08-csv-paste-column-mapper.html` | **CSV 粘贴解析与列映射导入器**<br>CSV Paste & Column Mapper | `stripe-fintech` | 明暗双态 | CRM 客户 CSV 粘贴导入、企业席位批量导入校验、运营活动白名单录入 | 实时解析粘贴的 CSV 文本、每列目标字段下拉映射与重复告警 |
| **ED-9** | `09-email-block-composer.html` | **邮件与通知块级编排器**<br>Email Block Composer | `linear-minimal` | 明暗双态 | SaaS 事务邮件模板配置、用量预警与账单通知编排、多端邮件预览与变量测试 | Hero/Text/Metric/CTA 块上下排序与显隐开关、实时编辑块内容 |
| **ED-10** | `10-regex-live-tester.html` | **正则表达式实时匹配实验室**<br>Regex Live Tester | `linear-minimal` | 明暗双态 | 表单校验正则在线调试、日志采集捕获组提取、数据安全脱敏规则验证 | 实时编辑正则与 g/i/m 标志开关、Email/IPv4/OrderID 预设一键切换 |
| **ED-11** | `11-block-slash-editor.html` | **块级文档斜杠编辑器**<br>Block Slash Editor | `linear-minimal` | 明暗双态 | 团队知识库与 Wiki 编辑、项目周报与会议纪要、任务待办与技术备忘录 | 输入 / 或点击块菜单切换 H2/正文/Callout/待办/代码块、新增、删除、上下移动文档块 |
| **ED-12** | `12-schema-field-designer.html` | **数据模型字段设计器**<br>Schema Field Designer | `linear-minimal` | 明暗双态 | Headless CMS 模型字段定义、AI JSON Schema 输出约束设计、低代码表单数据结构建模 | 增删数据字段并配置 string/number/boolean/enum/date 类型、Required 与 Unique 约束胶囊切换 |
| **ED-13** | `13-rest-api-playground-inspector.html` | **API 请求调试与响应检视器**<br>REST API Playground & Inspector | `linear-minimal` | 明暗双态 | 开发者文档与开放平台在线 API 调试台、SaaS Webhook / REST 接口联调工作台、企业内网接口状态、响应头与耗时排查面板 | 切换 3 组真实接口预设与 GET/POST/PUT/DELETE 方法色标、勾选启用或禁用 Query Params 与 Headers 参数行并同步 URL |
| **ED-14** | `14-env-secrets-dotenv-editor.html` | **环境变量与密钥配置编辑器**<br>Environment Variables & Secrets Editor | `linear-minimal` | 明暗双态 | 云部署控制台环境变量与加密密钥管理、Production / Preview / Development 多环境作用域隔离、批量粘贴 .env 文本解析导入与单行脱敏复制 | 切换全部 / Production / Preview / Development 环境筛选标签、行内显示/隐藏密钥明文、一键复制与删除 |
| **ED-15** | `15-cron-schedule-expression-builder.html` | **Cron 定时表达式可视化构建器**<br>Cron Schedule Expression Builder | `linear-minimal` | 明暗双态 | CI/CD 定时构建与数据同步任务调度配置、报表订阅与财务结账定时任务创建、运维备份窗口与巡检策略可视化校验 | 实时双向同步 Cron 表达式与分/时/日/月/周 5 段输入框、一键套用 5 组常用预设模板并实时校验语法 |
| **ED-16** | `16-webhook-payload-signature-tester.html` | **Webhook 签名校验与载荷调试器**<br>Webhook Payload & Signature Tester | `linear-minimal` | 明暗双态 | 支付与身份系统 Webhook HMAC 签名联调验证、开放平台开发者沙箱回调载荷篡改测试、事件投递 HTTP 200 / 401 响应模拟检查 | 切换 invoice.paid / order.refunded / scim.updated 事件模板、编辑 JSON 载荷或签名密钥即时重算摘要头 |
| **ED-17** | `17-graphql-query-variables-playground.html` | **GraphQL 查询与变量调试面板**<br>GraphQL Query & Variables Playground | `linear-minimal` | 明暗双态 | 开放平台与开发者控制台的 GraphQL 接口在线联调、企业内部中台查询模板预览与 JSON 变量校验、API 文档页内嵌可交互 Query 与响应查看器 | 在订单台账、租户配额与审计流三套查询预设间切换、编辑 JSON 变量并点击格式化自动美化缩进 |
