# 系统态与管理原语组件库（`components/h5-states/` · 19 套）

本目录收录 **19 套零依赖单文件 States, Auth & Admin 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **ST-1** | `01-empty-search-states.html` | **高质感空态与零结果引导套件（Empty States）**<br>Editorial Empty States Kit | `linear-minimal` | 明暗双态 | 搜索与筛选零结果引导、新租户首次进入空项目列表、无权限模块的优雅拦截与申请入口 | 无搜索结果 / 暂无项目 / 权限待开通三态一键切换、定制极简几何 SVG 线框插画随主题自适应 |
| **ST-2** | `02-editorial-error-pages.html` | **编辑风 403 / 404 / 500 异常拦截页**<br>Editorial Error Pages | `swiss-editorial` | 明暗双态 | HTTP 403 越权拦截页、404 路由缺失兜底页、500 服务异常诊断与故障上报页 | 403 / 404 / 500 三态编辑风排版切换、超大等宽状态码与可复制诊断 Request ID |
| **ST-3** | `03-skeleton-loader-pack.html` | **多版式微光骨架屏与实数据平滑切换**<br>Shimmer Skeleton Loader Pack | `linear-minimal` | 明暗双态 | BI 仪表盘首屏渐进加载、高密度表格与动态流骨架占位、减少布局偏移（CLS = 0）的异步视图 | 骨架加载态与真实数据一键平滑淡入切换、模拟 1.1s 真实异步加载过程 |
| **ST-4** | `04-passkey-sso-auth-card.html` | **极简企业 SSO / Passkey 无密码登录卡**<br>Enterprise SSO & Passkey Auth Card | `linear-minimal` | 明暗双态 | B 端 SaaS 无密码登录门户、企业微信 SSO 与 SAML 统一身份入口、WebAuthn Passkey 生物识别认证 | Passkey 生物识别两步模拟鉴权与登录成功态、企业微信 SSO 一键握手反馈 |
| **ST-5** | `05-audit-trail-activity-feed.html` | **操作审计日志与时间轴动态流（Audit Trail）**<br>Audit Trail Activity Feed | `linear-minimal` | 明暗双态 | 企业安全与 SOC2 合规审计中心、权限/密钥变更可追溯日志流、生产发布与配置回滚历史记录 | 按操作分类胶囊与关键词实时筛选日志、旧值 → 新值变更 Diff 胶囊直观对比 |
| **ST-6** | `06-rbac-permission-matrix.html` | **RBAC 角色权限矩阵勾选表**<br>RBAC Permission Matrix | `linear-minimal` | 明暗双态 | 企业多角色细粒度权限配置、SaaS 工作区安全策略管理、资源 × 操作（CRUD + 审批）矩阵勾选 | 4 种企业角色页签即时切换、点击矩阵复选框实时计算未保存变更项数 |
| **ST-7** | `07-api-key-secret-manager.html` | **API 密钥脱敏管理与轮换列表**<br>API Key & Secret Manager | `linear-minimal` | 明暗双态 | 大模型与云服务开发者控制台、OpenAPI 凭证脱敏查看与轮换、多作用域 Token 生命周期吊销管理 | 默认脱敏 sk_live_••••9a4f 支持单项显隐切换、一键复制完整明文密钥反馈 |
| **ST-8** | `08-webhook-delivery-inspector.html` | **Webhook 投递记录与一键重放检视器**<br>Webhook Delivery Inspector | `linear-minimal` | 明暗双态 | 支付/订单事件 Webhook 回调排障、开发者平台 HTTP 投递日志检视、失败回调一键重放恢复工具 | HTTP 200 / 500 / 429 投递列表与耗时胶囊、点击记录实时切换 Request / Response JSON 检视 |
| **ST-9** | `09-usage-quota-billing-meter.html` | **资源配额与超额计费水位仪表卡**<br>Usage Quota & Billing Meter | `linear-minimal` | 明暗双态 | SaaS 订阅账单与配额监控页、AI Token 与 GPU 算力消耗水位卡、多维度超额计费预警面板 | 4 项核心资源配额进度条与 80% 预警刻度线、模拟增购扩容包即时回落水位与清零超额预估 |
| **ST-10** | `10-onboarding-setup-checklist.html` | **新项目接入进度引导清单卡**<br>Onboarding Setup Checklist | `linear-minimal` | 明暗双态 | 新租户冷启动引导清单、开发者 SDK 快速接入步骤卡、企业项目上线前 Checklists | 环形 SVG 完成度仪表动态平滑追踪进度、可折叠步骤说明与一键完成切换 |
| **ST-11** | `11-avatar-stack-presence-bar.html` | **头像叠层与在线状态指示器组**<br>Avatar Stack & Presence Bar | `linear-minimal` | 明暗双态 | 多人协同文档与画布顶栏、研发值班与在线协作者名录、企业工单参与人叠层预览 | 交错叠层单字徽标头像与 +4 溢出弹出触发、绿/琥珀/灰三态在线状态指示圆点 |
| **ST-12** | `12-offline-sync-status-pill.html` | **离线重连与本地草稿同步状态胶囊**<br>Offline Sync Status Pill | `linear-minimal` | 明暗双态 | 弱网移动端表单本地草稿保活、本地优先（Local-First）协作应用顶栏、离线队列断网重连与冲突解决面板 | 已同步 / 同步中 / 离线暂存 (3条) / 冲突待合并四态模拟切换、实时本地暂存队列明细检视 |
| **ST-13** | `13-detail-header-description-list.html` | **详情页信息概览头与描述列表**<br>Detail Page Header & Description List | `linear-minimal` | 明暗双态 | ERP 合同/订单/工单标准详情页、CRM 大客档案与商机概览页、云资源实例与财务单据属性检视 | 一键复制单据编号并实时反馈已复制状态、页头内嵌子页签即时切换基本信息、结算条款与关联单据 |
| **ST-14** | `14-notification-preferences-matrix.html` | **多渠道通知偏好与订阅矩阵**<br>Notification Preferences & Channel Matrix | `linear-minimal` | 明暗双态 | SaaS 账户设置页多渠道通知订阅矩阵、企业审批与运维 P0 告警推送策略配置、免打扰时段与摘要汇总频率管控面板 | 每项事件与渠道组合支持无障碍 switch 开关并实时统计开启项、点击列头渠道名称可批量全开或关闭该渠道所有通知 |
| **ST-15** | `15-service-status-incident-page.html` | **服务状态与故障公告时间轴**<br>Service Status & Incident Timeline | `linear-minimal` | 明暗双态 | 云平台与 SaaS 公开服务健康状态页、核心接口 30 日可用性监控与 SLA 披露、故障恢复进度与计划维护窗口时间轴 | 切换「模拟降级演练 / 恢复全部正常」实时联动顶部状态横幅与服务状态、切换「订阅状态通知」开关获得即时反馈 |
| **ST-16** | `16-active-sessions-device-security.html` | **登录会话与受信任设备安全管理**<br>Active Sessions & Device Security | `stripe-fintech` | 明暗双态 | 企业账号中心活跃会话审计、丢失设备远程一键下线与撤销、Passkey / 硬件密钥多因素安全总览 | 单台设备点击「下线」立即注销会话并支持撤销恢复、点击「注销其他设备」展开内联二次确认条 |
| **ST-17** | `17-feature-flags-rollout-console.html` | **灰度发布与功能开关控制台**<br>Feature Flags & Gradual Rollout Console | `linear-minimal` | 明暗双态 | SaaS 多环境功能开关与按比例放量控制台、新版本灰测回滚与内部白名单定向开启、运维值班紧急降级熔断开关面板 | 在 Production 与 Staging 环境间切换独立开关状态、按全部 / 已开启 / 灰度中过滤功能开关列表 |
| **ST-18** | `18-data-retention-privacy-deletion-card.html` | **数据留存策略与隐私清理卡**<br>Data Retention & Privacy Policy Card | `linear-minimal` | 明暗双态 | 企业租户管理后台的审计日志留存周期与冷归档策略、GDPR / PIPL 合规场景下的组织数据档案一键导出、高风险过期快照缓存清理与二次确认防误触保护 | 切换 30天 / 90天 / 365天 / 永久 四档审计日志留存周期、开关自动脱敏与冷归档策略并实时更新预计清理时间 |
| **ST-19** | `19-desktop-erp-auth-workspace-login.html` | **桌面端认证中枢：登录·注册·找回密码·MFA 套件**<br>2027 Enterprise Auth Suite: Login, Register, Recovery & MFA | `linear-minimal` | 明暗双态 | 四模登录（密码/验证码/Passkey/扫码）配实时账号类型识别、大写锁定提醒与 5 次失败锁定倒计时、两步企业工作台注册（实时 4 段密码强度条 + 规则清单 -> 实时账套预览与 6 格 OTP 核验）、三步忘记密码找回（账号核验 -> 6 格键盘/粘贴 OTP -> 强密码重置并回填登录）与强制 MFA 二次验证 | 切换顶部风控策略模拟器体验标准通行、强制 2FA、密码错误防爆破锁定与弱网超时重试、在登录、注册、找回密码之间无缝切换，左侧建筑感面板随当前流程与输入内容实时联动 |
