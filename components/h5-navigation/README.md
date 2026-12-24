# 导航与布局容器组件库（`components/h5-navigation/` · 18 套）

本目录收录 **18 套零依赖单文件 Navigation & Layout 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **NV-1** | `01-floating-safe-dock.html` | **安全区悬浮磨砂底栏 Dock**<br>Floating Safe-Area Glass Dock | `apple-bento` | 明暗双态 | 企微自建应用 H5、移动端工具主导航、AI 助手底栏 | 弹簧滑动高亮胶囊、红点消息角标 |
| **NV-2** | `02-scroll-reveal-header.html` | **滚动渐隐折叠磨砂顶栏**<br>Scroll-Aware Frosted Header | `apple-bento` | 明暗双态 | iOS 大标题详情页、企微项目日志、长列表顶部吸顶 | 滚动触发大标题渐隐吸顶、磨砂玻璃渐显 |
| **NV-3** | `03-capsule-tabbar.html` | **弹簧胶囊滑动 TabBar**<br>Spring Capsule Scrollable TabBar | `linear-minimal` | 明暗双态 | 多频道内容切换、ERP 单据状态页签、企微监控分类 | 动态测量不等宽页签、黑色胶囊弹性形变滑移 |
| **NV-4** | `04-collapsible-rail-sidebar.html` | **工作台双态可折叠侧边栏布局**<br>Collapsible Dual-State Sidebar Shell | `linear-minimal` | 明暗双态 | SaaS 控制台主导航、AI 研发工作台侧栏、高信息密度 B 端管理后台 | 256px ↔ 56px 零重排双层淡切折叠（独立全宽层 + 迷你图标轨）、边界悬浮圆形折叠手柄与键盘 [ 快捷键双触发 |
| **NV-5** | `05-overflow-breadcrumb-bar.html` | **带折叠省略下拉的面包屑路径栏**<br>Overflow Breadcrumb Bar | `linear-minimal` | 明暗双态 | 网盘与文档层级目录、代码仓库与发布资产浏览、多级部门组织架构钻取 | 超长路径自动将中间层级折叠入省略下拉菜单、点击省略菜单或任意路径段即时回跳 |
| **NV-6** | `06-approval-timeline-stepper.html` | **纵向/横向审批流步骤时间轴（Stepper）**<br>Approval Timeline Stepper | `linear-minimal` | 明暗双态 | ERP 预算与采购审批流、企微报销与合同会签进度、发布上线多级变更审批 | 4 阶段已完成/审批中/待处理/已退回四态流转、模拟推进下一步与退回修正交互 |
| **NV-7** | `07-resizable-split-pane.html` | **拖拽分栏尺寸调节器（Split Pane）**<br>Resizable Split Pane | `linear-minimal` | 明暗双态 | Master-Detail 邮件与工单工作台、代码差异与日志检视器、AI 提示词与预览双栏编辑器 | Pointer Events 指针捕获丝滑拖拽 25%–75% 分栏、双击分隔条即时复位 50/50 |
| **NV-8** | `08-smart-pagination-bar.html` | **智能页码、条数切换与快捷跳转分页条**<br>Smart Pagination Bar | `linear-minimal` | 明暗双态 | ERP 订单与发票明细表格、日志检索与用户列表底栏、高数据量后台报表分页 | 智能首尾省略号页码算法、10 / 20 / 50 每页条数动态重算总页数 |
| **NV-9** | `09-workspace-org-switcher.html` | **多租户工作空间与环境切换菜单**<br>Multi-Tenant Workspace Switcher | `linear-minimal` | 明暗双态 | 多租户 SaaS 组织切换、Prod / Staging 环境隔离控制台、Vercel / Linear 风格顶栏工作区菜单 | 组织首字母徽章与订阅套餐标签展示、关键词实时筛选多租户空间 |
| **NV-10** | `10-tree-file-explorer.html` | **树形目录与文件资源浏览器**<br>Tree File Explorer | `linear-minimal` | 明暗双态 | 在线代码仓库与 IDE 目录树、企业知识库多级文档导航、配置文件与资源资产管理器 | 多级文件夹展开与收起动画、按文件后缀自动匹配语义 SVG 图标 |
| **NV-11** | `11-uptime-status-history-bar.html` | **服务可用性 60 日状态条（Statuspage）**<br>60-Day Uptime Status Bar | `linear-minimal` | 明暗双态 | 云服务公开 Statuspage 状态页、SaaS SLA  SLA 历史可用性承诺、运维监控总览页核心链路健康度 | 3 大核心服务 60 日离散可用性柱条、悬浮或点击任意单日柱条实时检视日期、SLA 百分比与故障摘要 |
| **NV-12** | `12-mobile-segmented-subnav.html` | **移动端吸顶二级分段筛选导航**<br>Mobile Sticky Segmented Subnav | `apple-bento` | 明暗双态 | 企微 H5 待办与工单频道筛选、移动端内容流吸顶二级分类栏、高密度列表排序与标签复合过滤 | 横向可滑动分类胶囊自动居中对齐、右侧排序筛选浮层切换最新/高优排序 |
| **NV-13** | `13-multi-tab-workspace-bar.html` | **多页签工作台标签栏（Multi-Tab Workspace）**<br>Multi-Tab Workspace Bar | `linear-minimal` | 明暗双态 | ERP / 中后台多开页面工作台、财务与订单多单据并行核对、高密度 B 端运营控制台 | 固定首页签与可关闭多页签自由切换及新建、未保存编辑态圆点标记与单据刷新动画 |
| **NV-14** | `14-settings-shell-unsaved-bar.html` | **分栏设置页壳层与未保存提示条**<br>Settings Shell & Unsaved Changes Bar | `linear-minimal` | 明暗双态 | SaaS 工作区与租户系统配置页、企业级安全策略与通知偏好中心、多分组长表单偏好设置壳层 | 左侧分组导航与右侧配置区块实时联动（移动端自动转为横向胶囊栏）、任意表单项变更自动比对基线并弹出底部未保存更改浮条 |
| **NV-15** | `15-topnav-mega-menu-bar.html` | **顶部主导航与多列 Mega Menu 面板**<br>Top Navbar & Multi-Column Mega Menu | `linear-minimal` | 明暗双态 | SaaS 产品官网与开发者门户顶栏、多产品线企业云平台全局导航、文档站与控制台统一顶部导航栏 | 点击或悬停顶栏触发器无缝切换多列 Mega Menu 面板、左侧双列功能矩阵与右侧专题推荐卡联动展示 |
| **NV-16** | `16-docs-three-column-reader.html` | **文档站三栏阅读器壳层（Docs Reader）**<br>Three-Column Docs Reader Shell | `linear-minimal` | 明暗双态 | 开发者 SDK 与 API 文档站、企业内部工程规范与设计系统手册、长篇 SOP 与架构评审阅读页 | 左栏支持关键字检索与分组章节切换并同步更新面包屑和阅读时长、正文内置真实 Scroll-Spy 联动右侧本页大纲高亮与平滑跳转 |
| **NV-17** | `17-workspace-context-view-header.html` | **工作空间上下文顶栏与多视图切换器**<br>Workspace Context Header & View Switcher | `linear-minimal` | 明暗双态 | SaaS 项目空间顶部面包屑与成员协同栏、列表 / 看板 / 排期 / 统计多视图统一导航头、高频筛选胶囊与密度切换组合工具条 | 点击空间选择器在「供应链中台 / 财资对账 / AI 研发平台」间切换并刷新内容、切换列表 / 看板 / 排期 / 统计四组视图模式 |
| **NV-18** | `18-stepped-onboarding-progress-rail.html` | **分步初始化引导侧轨与任务卡**<br>Stepped Onboarding Progress Rail | `linear-minimal` | 明暗双态 | B2B SaaS 新租户首次工作空间初始化引导、开发者接入 SDK / API 密钥与回调的分步清单、企业安全合规配置向导与实时进度追踪侧轨 | 点击左侧 5 个引导步骤自由切换右侧配置任务详情、点击标记已完成实时更新完成计数与顶部进度条 |
