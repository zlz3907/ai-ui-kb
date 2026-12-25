# 手势弹层与反馈组件库（`components/h5-overlays/` · 21 套）

本目录收录 **21 套零依赖单文件 Overlays & Feedback 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **OV-1** | `01-draggable-bottom-sheet.html` | **跟手拖拽阻尼底部抽屉**<br>Draggable Bottom Sheet | `apple-bento` | 明暗双态 | 规格选择、筛选抽屉、评论面板 | Pointer 跟手拖拽、上拉阻尼橡皮筋 |
| **OV-2** | `02-glass-action-sheet.html` | **毛玻璃动作面板**<br>Glass ActionSheet | `spatial-glass` | 明暗双态 | 分享操作菜单、文件管理操作、删除确认二次拦截 | Apple HIG 分组磨砂动作面板、明暗双态折射材质与 @supports 兜底 |
| **OV-3** | `03-dynamic-island-toast.html` | **灵动岛式胶囊通知**<br>Dynamic Island Capsule Toast | `linear-minimal` | 明暗双态 | 异步保存反馈、AI 完成通知、弱网降级提示 | 顶部胶囊弹性形变、加载/成功/AI/警告四态切换 |
| **OV-4** | `04-context-popover-dialog.html` | **玻璃右键菜单、Popover 与弹簧确认框**<br>Context Menu, Popover & Dialog | `linear-minimal` | 明暗双态 | ERP 表格右键快捷菜单、BI 指标口径解释 Popover、高质感居中弹簧确认弹窗 | 右键/按钮呼出防边界溢出玻璃菜单、指标公式解释 Popover |
| **OV-5** | `05-stacked-sonner-toasts.html` | **Sonner 风格可堆叠展开通知栈**<br>Stacked Sonner Toasts | `linear-minimal` | 明暗双态 | 连续操作非阻断式通知反馈、删除/归档带撤销动作的轻量 Toast 栈、多任务后台完成状态依次入栈 | 点击不同状态按钮实时压入新通知卡片、悬停或点击堆叠区平滑扇形展开全部通知 |
| **OV-6** | `06-spotlight-onboarding-tour.html` | **聚光灯新手指引浮层（Onboarding Coachmark）**<br>Spotlight Onboarding Coachmark Tour | `linear-minimal` | 明暗双态 | 新功能上线分步聚光灯引导、复杂 BI/ERP 首次登录核心入口教学、AI 助手能力发现 Coachmark | 三步聚光灯平滑切换高亮目标区域并压暗其余画布、支持上一步/下一步/跳过与圆点直达跳转 |
| **OV-7** | `07-slide-over-inspector-drawer.html` | **右侧无刷新详情检查抽屉（Slide-Over Inspector）**<br>Slide-Over Inspector Drawer | `linear-minimal` | 明暗双态 | ERP/CRM 列表行点击滑出右侧详情检查器、工单与合同快速审批不离开主列表上下文、多标签属性与操作日志无刷新查阅 | 点击任意单据行平滑滑出右侧检查抽屉、抽屉内切换概览/属性/记录三标签并执行快速审批 |
| **OV-8** | `08-keyboard-shortcuts-modal.html` | **快捷键速查面板弹窗（Shortcuts Cheat-Sheet）**<br>Keyboard Shortcuts Cheat-Sheet Modal | `linear-minimal` | 明暗双态 | 效率工具按 ? 呼出的快捷键速查弹窗、IDE/Linear 风格键盘优先工作台帮助面板、多分组指令实时搜索检索卡 | 实时输入关键词过滤分组快捷键列表、点击或按下键盘快捷键高亮对应实体键帽 |
| **OV-9** | `09-notification-center-popover.html` | **消息通知中心铃铛浮层（Inbox Popover）**<br>Notification Center Inbox Popover | `linear-minimal` | 明暗双态 | SaaS 顶栏铃铛红点通知中心浮层、审批提醒与 @提及 分组收件箱、企微/协作工具未读消息一键清零与归档 | 点击顶栏铃铛展开/收起通知浮层并同步未读角标、切换全部/未读/@我标签筛选消息流 |
| **OV-10** | `10-hover-entity-preview-card.html` | **人名与单据实体悬停预览卡（Hover Card）**<br>Hover Entity Preview Card | `swiss-editorial` | 明暗双态 | 文档或审批流中 @人名 悬停名片预览、工单号/合同号内联胶囊无跳转详情卡、多实体（人员/合同/仓库）零打断快捷查验 | 悬停或点击正文中的人员/合同/仓库胶囊切换富信息预览卡、预览卡内置一键复制编号或发起联系快捷动作 |
| **OV-11** | `11-announcement-status-banners.html` | **系统公告、灰度维护与弱网横幅套件**<br>System Announcement & Status Banners | `linear-minimal` | 明暗双态 | SaaS 顶栏发版公告与灰度能力推介、计划停机维护实时倒计时预警横幅、弱网断联降级提示与自动重连状态条 | 实时跳动的维护倒计时与单条关闭控制、点击弱网横幅立即重试模拟重连并平滑切换为已恢复态 |
| **OV-12** | `12-floating-bulk-action-bar.html` | **多选底部悬浮批量操作浮条（Bulk Action Pill）**<br>Floating Bulk Action Pill Bar | `linear-minimal` | 明暗双态 | ERP/CRM 多选列表底部黑曜石批量操作浮条、审批单批量导出、指派与归档流转、选中即弹性浮起、清空即收起的零干扰工作台 | 勾选列表项或全选实时唤起底部黑曜石操作浮条、执行批量导出/指派/归档并即时反馈结果 |
| **OV-13** | `13-form-confirm-dialog-suite.html` | **标准表单弹窗与高危二次确认框**<br>Form Modal & Destructive Confirm Dialog | `linear-minimal` | 明暗双态 | 中后台新建/编辑实体的标准表单弹窗、删除项目、吊销密钥等高危操作二次确认、发布上线、权限变更等不可逆动作轻量确认框 | 三种高频企业级弹窗模式一键切换与唤起演示、表单弹窗内置必填校验、环境切换与异步提交加载态 |
| **OV-14** | `14-image-gallery-lightbox.html` | **图片灯箱与画廊预览器（Lightbox）**<br>Image Gallery & Lightbox Viewer | `linear-minimal` | 明暗双态 | 设计稿与工程架构图附件预览、监控曲线与故障凭证画廊查看、移动端与文档插图灯箱审阅 | 支持缩放（50%–250%）、双击放大、放大后拖拽平移与一键适配复位、支持左右 90° 旋转、水平翻转、透明棋盘格背景与 EXIF 信息栏展开 |
| **OV-15** | `15-global-search-spotlight-modal.html` | **全局跨模块搜索与最近访问浮层**<br>Global Search & Recent Entities Spotlight | `linear-minimal` | 明暗双态 | 企业中台跨单据/文档/成员全局检索、SaaS 工作台顶部搜索框展开浮层、无鼠标键盘流 ↑/↓/Enter 快速跳转与最近访问 | 实时关键字过滤并高亮命中片段，支持清空与空态重置、5 组作用域页签（全部/单据/文档/成员/快捷操作）联动过滤与计数 |
| **OV-16** | `16-import-export-progress-modal.html` | **数据批量导出与任务进度弹层**<br>Batch Export & Job Progress Modal | `linear-minimal` | 明暗双态 | ERP 与财务台账多格式批量导出对话框、后台报表生成与异步压缩下载进度反馈、按字段组精细裁剪导出列并估算文件体积 | 在 CSV / Excel / JSON Lines 三种格式卡片间切换并实时估算文件体积、切换导出范围（当前筛选 / 全部数据）并点选 6 个字段组胶囊 |
| **OV-17** | `17-share-permissions-access-modal.html` | **文档协作者与链接权限弹窗**<br>Share & Link Permissions Modal | `linear-minimal` | 明暗双态 | 知识库文档与设计稿的协作者邀请及角色分配、企业 SaaS 外部公开链接与过期时间安全管控、报表、项目空间与 BI 看板的只读或编辑权限分享 | 输入邮箱并选择初始角色快速添加协作者、点击协作者角色胶囊在可查看、可编辑与管理者间循环切换或移除 |
| **OV-18** | `18-cookie-consent-preferences-modal.html` | **隐私与 Cookie 偏好设置弹窗**<br>Privacy & Cookie Preferences Modal | `linear-minimal` | 明暗双态 | B2B SaaS 官网与国际站 GDPR / PIPL 隐私合规授权弹窗、用户随时修改遥测、个性化与归因 Cookie 分类偏好、企业信任中心嵌入透明化数据收集类别开关面板 | 必要安全与会话保持锁定启用态，不可关闭、独立切换产品性能、体验个性化与营销归因三类开关 |
| **OV-19** | `19-erp-bulk-import-validation-modal.html` | **ERP 批量表格导入与逐行校验向导**<br>ERP Bulk Spreadsheet Import & Row Validation Wizard | `linear-minimal` | 明暗双态 | Excel 期初库存与物料台账三步式导入向导、列标题自动映射与异常单元格高亮定位、行内一键修复负库存与缺失物料编码后执行导入 | 点击顶部步骤条在上传模板、字段映射与逐行校验预览三步间自由切换、开启仅看异常行快速过滤问题数据，或点击行内修正按钮就地修复 |
| **OV-20** | `20-erp-print-preview-layout-modal.html` | **ERP 单据套打预览与纸张版式弹窗**<br>ERP Voucher Print Preview & Paper Layout Modal | `linear-minimal` | 明暗双态 | 采购入库单 A4 标准版、241×140 针式三联单与 80mm 仓单切换预览、隐去单价金额供仓库收货联使用并支持仅套打数据校准、核对二维码溯源标识、四栏签字区与打印份数后导出 PDF 或直打 | 切换 A4 标准 / 针式三联 / 80mm 仓单及纵横向实时改变纸张画幅与排版密度、拨动 5 项版式开关即时控制价格列、税额汇总、签字栏、溯源二维码与套打底框 |
| **OV-21** | `21-desktop-erp-inbox-toast-center.html` | **桌面端 ERP 消息收件箱与实时浮窗通知**<br>2027 Desktop ERP Notification Inbox & Live Toast Stack | `linear-minimal` | 明暗双态 | 审批待办、低库存预警、结账提醒与批处理完成通知的分渠道收件箱、桌面端右下角多层玻璃镜面浮窗通知栈实时预览、消息行内直接执行批准、退回、生成补货单并同步未读计数 | 在全部、待办审批、库存预警与系统通知之间切换过滤消息流、点击消息行内批准/退回/生成补货单即时处理任务并扣减未读数 |
