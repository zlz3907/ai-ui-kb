# 编辑器与工作台组件库（`components/h5-editors/`）

面向开发者工具、低代码配置平台、协同文档、BI 查询与数据导入场景的 12 款零依赖单文件交互组件（`ED-1` ~ `ED-12`），全部原生支持 Light / Dark 双主题与 320px 移动端自适应。

| 编号 | 文件名 | 组件名称 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- |
| **ED-1** | `01-markdown-split-editor.html` | **Markdown 实时分栏编辑器** | 技术文档、Release Note、工单描述 | 工具栏插入语法、编辑/分栏/预览三态切换、安全实时渲染、词数与阅读时间统计 |
| **ED-2** | `02-code-block-tabs-diff.html` | **多语言代码块与 Diff 切换器** | 开发者文档 SDK 示例、版本迁移对比 | TS/Python/cURL 切换、行号与焦点行高亮、Normal/Diff 切换、换行与形变复制 |
| **ED-3** | `03-json-tree-inspector.html` | **JSON 折叠树检视与路径复制器** | Webhook 调试、API 响应检视 | 节点逐层折叠展开、关键词实时检索高亮、全部展开/折叠、点击复制 JSONPath |
| **ED-4** | `04-sql-query-workbench.html` | **轻量 SQL 查询工作台** | BI 自助取数、AI Text-to-SQL 验证 | 预设查询模板、点击 Schema 字段插入、运行模拟毫秒耗时、结果集排序与 CSV 复制 |
| **ED-5** | `05-formula-variable-builder.html` | **公式与变量表达式编排器** | SaaS 指标计算、计费与佣金规则 | 点击变量与运算符胶囊组装、无 eval 安全实时求值、沙盒变量实时调参重算 |
| **ED-6** | `06-workflow-node-canvas.html` | **极简自动化节点流画布** | Webhook 自动化、Agent 管线编排 | SVG 三次贝塞尔连线、点击节点属性检查器编辑、模拟运行脉冲动画与耗时追踪 |
| **ED-7** | `07-inline-comment-thread.html` | **文档行内批注与解决流** | PRD 协同评审、合同条款审校 | 文档高亮锚点切换线程、表情回应计数、发表新回复、已解决/重新打开状态闭环 |
| **ED-8** | `08-csv-paste-column-mapper.html` | **CSV 粘贴解析与列映射导入器** | CRM 名单导入、席位批量录入 | CSV 实时解析、每列目标字段下拉映射、邮箱/数值行级异常高亮、一键修复与导入 |
| **ED-9** | `09-email-block-composer.html` | **邮件与通知块级编排器** | 事务邮件模板、用量预警推送 | Hero/Text/Metric/CTA 块排序与显隐、`{{变量}}` 实时插值、Desktop/Mobile 预览 |
| **ED-10** | `10-regex-live-tester.html` | **正则表达式实时匹配实验室** | 日志提取规则、表单校验调试 | 正则与 `g`/`i`/`m` 标志位切换、Email/IPv4/OrderID 预设、行内高亮与捕获组列表 |
| **ED-11** | `11-block-slash-editor.html` | **块级文档斜杠编辑器** | 团队知识库、SOP 与会议纪要 | 斜杠菜单转换 H2/正文/Callout/待办/代码、块增删排序、待办进度与 JSON 大纲 |
| **ED-12** | `12-schema-field-designer.html` | **数据模型字段设计器** | CMS 建模、AI JSON Schema 约束 | 增删字段与五类数据类型、Required/Unique 开关、实时生成标准 JSON Schema 并复制 |

## 编辑器与工作台设计守则
1. **等宽数字与源码可读性**：行号、耗时、字节数、匹配索引与公式结果统一使用 `font-variant-numeric: tabular-nums` 搭配系统等宽字体栈，消除跳动感。
2. **安全优先的无副作用预览**：Markdown 渲染先转义 HTML 再解析安全子集；公式求值采用纯递归下降解析器，彻底杜绝 `eval()` 与 XSS 注入风险。
3. **窄屏零横向溢出**：代码视口、SQL 结果表、CSV 映射表与节点画布一律包裹在 `overflow-x: auto; max-width: 100%` 独立滚动容器内，工具栏按钮保持 `white-space: nowrap; flex-shrink: 0` 防止竖向折行。
