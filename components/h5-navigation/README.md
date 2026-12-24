# H5 导航与容器组件（`components/h5-navigation/`）

涵盖移动端 H5、企业微信工作台与高密度 B 端 SaaS 的 16 套导航与布局容器原语，全部内置 Light / Dark 双主题与 320px 零溢出适配。

| 编号 | 文件名 | 组件名称 | 适用场景 | 核心交互特征 |
| --- | --- | --- | --- | --- |
| **NV-01** | `01-floating-safe-dock.html` | **安全区悬浮磨砂底栏 Dock** | 企微 H5、AI 助手主导航 | 暗色磨砂胶囊 + 弹簧高亮滑块 + 红点提醒 + `env(safe-area-inset-bottom)` |
| **NV-02** | `02-scroll-reveal-header.html` | **滚动渐隐折叠磨砂顶栏** | 大标题详情页、长列表吸顶 | 滚动触发大标题渐隐为紧凑吸顶磨砂栏 + 一键平滑置顶 |
| **NV-03** | `03-capsule-tabbar.html` | **弹簧胶囊滑动 TabBar** | 多频道切换、监控/审批状态栏 | 动态测量不等宽页签，黑色胶囊弹性形变追踪滑动 |
| **NV-4** | `04-collapsible-rail-sidebar.html` | **工作台双态可折叠侧边栏布局** | SaaS 控制台、AI 研发工作台 | 256px ↔ 56px 零重排双层折叠、边界悬浮手柄、实时搜索与嵌套目录树、移动端抽屉降级 |
| **NV-5** | `05-overflow-breadcrumb-bar.html` | **带折叠省略下拉的面包屑路径栏** | 深层目录、知识库与代码资产 | 中间路径自动折叠入 `…` 浮层菜单 + 逐层钻取 + 路径复制 |
| **NV-6** | `06-approval-timeline-stepper.html` | **纵向/横向审批流步骤时间轴（Stepper）** | ERP 审批单、多级发布签核 | 四态流转节点 + 模拟推进/退回 + 纵横双布局切换 |
| **NV-7** | `07-resizable-split-pane.html` | **拖拽分栏尺寸调节器（Split Pane）** | 主从工单视图、日志检视器 | Pointer Capture 25%–75% 丝滑拖拽 + 双击复位 50/50 |
| **NV-8** | `08-smart-pagination-bar.html` | **智能页码、条数切换与快捷跳转分页条** | 报表与订单明细表格底栏 | 智能省略页码 + 10/20/50 条数切换 + 页码直跳 + 实时区间读数 |
| **NV-9** | `09-workspace-org-switcher.html` | **多租户工作空间与环境切换菜单** | 多租户 SaaS、Prod/Staging 隔离 | 首字母组织徽章 + 搜索过滤 + 环境切换 + 即时新建沙箱 |
| **NV-10** | `10-tree-file-explorer.html` | **树形目录与文件资源浏览器** | IDE 文件树、文档与配置目录 | 递归折叠目录 + 语义文件类型图标 + 关键字自动展开过滤 |
| **NV-11** | `11-uptime-status-history-bar.html` | **服务可用性 60 日状态条（Statuspage）** | SLA 状态页、核心链路健康度 | 3 服务 × 60 日离散状态条 + 单日可用率与故障根因检视 |
| **NV-12** | `12-mobile-segmented-subnav.html` | **移动端吸顶二级分段筛选导航** | 企微任务流、H5 二级分类栏 | 横向滑动胶囊 + 排序筛选浮层 + 滚动吸顶磨砂微阴影 |
| **NV-13** | `13-multi-tab-workspace-bar.html` | **多页签工作台标签栏（Multi-Tab Workspace）** | ERP 多开工作台、财务订单核对 | 固定首页签 + 可关闭多页签 + 未保存橙点 + 右键/批量菜单 + 新建恢复视图 |
| **NV-14** | `14-settings-shell-unsaved-bar.html` | **分栏设置页壳层与未保存提示条** | SaaS 系统设置、安全与通知中心 | 桌面双栏/移动横向标签 + 脏数据基线比对 + 底部浮现未保存操作条 |
| **NV-15** | `15-topnav-mega-menu-bar.html` | **顶部主导航与多列 Mega Menu 面板** | SaaS 官网、云平台与门户顶栏 | 双列功能网格 + 右侧专题推荐卡 + 移动端折叠菜单 + Esc 收起 |
| **NV-16** | `16-docs-three-column-reader.html` | **文档站三栏阅读器壳层（Docs Reader）** | SDK/API 文档站、内部知识库、设计系统手册 | 左目录切换章节 + 中正文 Callout/一键复制代码块 + 右侧本页大纲联动 |
