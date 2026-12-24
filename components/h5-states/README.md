# 系统状态、鉴权与企业后台原语（`components/h5-states/`）

覆盖企业级 SaaS、开放平台与本地优先应用的 13 套高质感系统态、无密码鉴权与管理原语。全套零外部依赖，内置 Light / Dark 双主题与 320px 零溢出适配。

| 编号 | 文件名 | 组件名称 | 适用场景 | 核心交互特征 |
| --- | --- | --- | --- | --- |
| **ST-1** | `01-empty-search-states.html` | **高质感空态与零结果引导套件（Empty States）** | 零结果搜索、首次空项目、无权限边界 | 三态极简几何 SVG 插画切换 + 主次 CTA 即时反馈 |
| **ST-2** | `02-editorial-error-pages.html` | **编辑风 403 / 404 / 500 异常拦截页** | 权限拦截、路由缺失、上游异常页 | 超大等宽状态码 + 可复制诊断 Request ID + 模拟重试探针 |
| **ST-3** | `03-skeleton-loader-pack.html` | **多版式微光骨架屏与实数据平滑切换** | BI 首屏、表格与动态流异步加载 | 骨架 ↔ 真实数据零 CLS 淡入切换 + `prefers-reduced-motion` 保护 |
| **ST-4** | `04-passkey-sso-auth-card.html` | **极简企业 SSO / Passkey 无密码登录卡** | B 端无密码门户、企微 SSO 入口 | Passkey 生物识别两步态 + 企微 SSO + Magic Link 倒计时闭环 |
| **ST-5** | `05-audit-trail-activity-feed.html` | **操作审计日志与时间轴动态流（Audit Trail）** | 安全合规中心、权限/部署追溯 | 分类过滤 + `旧值 → 新值` Diff 胶囊 + 可展开复制 JSON 载荷 |
| **ST-6** | `06-rbac-permission-matrix.html` | **RBAC 角色权限矩阵勾选表** | 企业角色权限编排与安全策略 | 4 角色页签 + 矩阵复选实时追踪未保存改动项 + 一键保存/还原 |
| **ST-7** | `07-api-key-secret-manager.html` | **API 密钥脱敏管理与轮换列表** | 开发者平台、AI 网关凭证管理 | `sk_live_••••9a4f` 脱敏显隐 + 复制 + 内联签发 + 吊销/恢复 |
| **ST-8** | `08-webhook-delivery-inspector.html` | **Webhook 投递记录与一键重放检视器** | 支付/事件回调排障控制台 | HTTP `200/500/429` 列表 + Request/Response JSON 检视 + 一键重放转绿 |
| **ST-9** | `09-usage-quota-billing-meter.html` | **资源配额与超额计费水位仪表卡** | 按量计费账单、GPU/API 水位监控 | 4 维进度条 + 80% 预警线 + 模拟 2× 扩容与峰值超额测算 |
| **ST-10** | `10-onboarding-setup-checklist.html` | **新项目接入进度引导清单卡** | 新租户冷启动与 SDK 快速接入 | 环形 SVG 进度仪表 + 折叠引导步骤 + 全达成上线就绪横幅 |
| **ST-11** | `11-avatar-stack-presence-bar.html` | **头像叠层与在线状态指示器组** | 多人实时协同顶栏、值班名录 | 负边距头像叠层 + `+4` 溢出展开 + 三态在线圆点与职能筛选 |
| **ST-12** | `12-offline-sync-status-pill.html` | **离线重连与本地草稿同步状态胶囊** | 弱网外勤表单、Local-First 应用 | 四态同步胶囊模拟 + 本地队列明细 + 手动重连与冲突一键合并 |
| **ST-13** | `13-detail-header-description-list.html` | **详情页信息概览头与描述列表** | ERP 合同/订单、CRM 大客档案 | 可复制单据编号 + 关键汇总条 + 子页签 + 3/2/1 列描述列表 + 状态推进 |
