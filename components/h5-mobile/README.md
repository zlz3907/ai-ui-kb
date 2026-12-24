# 移动 H5 原生手势组件库（`components/h5-mobile/` · 17 套）

本目录收录 **17 套零依赖单文件 Mobile H5 Native 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **MB-1** | `01-swipeable-card-deck.html` | **移动端惯性滑动决策卡叠**<br>Swipeable Card Deck | `apple-bento` | 明暗双态 | 企微移动审批、销售线索快筛、内容审核队列 | 跟手拖拽旋转、方向印章渐显 |
| **MB-2** | `02-ios-action-sheet-menu.html` | **iOS/企微原生感底部操作菜单**<br>iOS Native Action Sheet | `apple-bento` | 明暗双态 | 企微文件操作菜单、内容管理与分享、高危删除二次确认 | 底部弹簧上滑、危险操作警示态 |
| **MB-3** | `03-indexed-contact-list.html` | **通讯录字母索引吸顶列表**<br>Indexed Contact List | `apple-bento` | 明暗双态 | 企业通讯录选人、客户目录检索、地区/城市索引选择器 | 吸顶分组字母头、右侧 A-Z 滑选定位 |
| **MB-4** | `04-floating-dock-tabbar.html` | **悬浮胶囊底栏与中置快捷创建键**<br>Floating Dock Tabbar | `apple-bento` | 明暗双态 | 移动端主导航框架、协同工作台悬浮底栏、快捷创建浮层菜单 | 4 视图无缝切换、点击消除未读红点 |
| **MB-5** | `05-voice-message-bubble.html` | **移动端语音消息波形气泡与转文字**<br>Voice Message Bubble | `apple-bento` | 明暗双态 | 企微语音消息转写、AI 语音速记回放、销售拜访录音质检 | 波形逐条进度播放、点击波形定位进度 |
| **MB-6** | `06-story-progress-carousel.html` | **顶部进度分段轮播故事卡**<br>Story Progress Carousel | `swiss-editorial` | 明暗双态 | 高管移动端早报、新版本发布亮点、团队周报速览 | 4 段顶轨自动推进、左右热区点击切页 |
| **MB-7** | `07-pin-biometric-keypad.html` | **金融级 6 位安全 PIN 码键盘**<br>PIN & Biometric Keypad | `apple-bento` | 明暗双态 | 企业财务放款鉴权、移动支付密码校验、生物识别快捷解锁 | 6 位掩码圆点跳动、实体/触屏数字键盘输入 |
| **MB-8** | `08-mobile-filter-drawer.html` | **移动端多维筛选抽屉**<br>Mobile Filter Drawer | `apple-bento` | 明暗双态 | 移动端订单多维筛选、企微审批单检索、商品与预算带过滤 | 顶部筛选条快启抽屉、品类/状态多选胶囊 |
| **MB-9** | `09-sticky-mobile-checkout-bar.html` | **移动端吸底合算与费用明细展开条**<br>Sticky Mobile Checkout Bar | `apple-bento` | 明暗双态 | 移动端订单合算条、费用明细透明上滑、提交防重加载状态 | 实时加减数量重算、点击明细展开费用拆解单 |
| **MB-10** | `10-longpress-context-preview.html` | **长按触觉预览与悬浮快捷菜单**<br>Long-Press Context Preview | `apple-bento` | 明暗双态 | 企微消息长按菜单、移动端快捷表情回应、卡片上下文浮层预览 | 长按按压缩放触发、背景高斯模糊聚焦 |
| **MB-11** | `11-mobile-wheel-picker-cells.html` | **移动端分组表单单元格与底部滚轮选择器**<br>Mobile Cell Group & Wheel Picker | `apple-bento` | 明暗双态 | 企微/钉钉移动端偏好与拜访预约表单、iOS 风格分组设置单元格列表、双列联动日期/时段滚轮选择器弹层 | 支持单列（城市/人数）与双列联动（日期 + 时段）底部滚轮选择器、支持真实 Pointer 跟手上下拖拽吸附选中、点击选项与上下方向键微调 |
| **MB-12** | `12-mobile-approval-signoff-sheet.html` | **企微移动端审批详情与底部签批栏**<br>Mobile Approval Detail & Sign-off Bar | `apple-bento` | 明暗双态 | 企业微信/钉钉移动审批单签核、采购预算与用印移动流转详情、值班高危变更手机端授权确认 | 点击附件行展开内联 PDF 报价摘要预览，并展示抄送人头像条、快捷意见芯片一键填入审批意见，签批后实时把意见与时间戳回显到时间轴 |
| **MB-13** | `13-mobile-photo-grid-uploader.html` | **移动端九宫格图片上传与排序卡**<br>Mobile Multi-Photo Uploader & Reorder Grid | `apple-bento` | 明暗双态 | 企微移动端现场巡检拍照留证上传、售后工单与报修多图附件排序管理、电商评价与内容发布九宫格封面设置 | 3×3 九宫格展示纯矢量设备巡检图，首位自动佩戴「封面」标识、支持一键前移设为封面、移除图片并实时更新数量上限计数 |
| **MB-14** | `14-wecom-checkin-attendance-card.html` | **企微外勤定位打卡与考勤卡**<br>WeCom Field Check-In Card | `apple-bento` | 明暗双态 | 企业微信工区围栏上下班打卡、销售与售后人员外勤 GPS 拜访签到、移动端月度考勤统计摘要卡 | 切换「工区围栏打卡 / 外勤拜访打卡」并更新地理围栏校验提示、点击圆形打卡按钮实时记录下班时间并更新考勤卡槽状态 |
| **MB-15** | `15-mobile-live-delivery-tracker-sheet.html` | **移动端实时物流追踪与骑手联络卡**<br>Mobile Live Delivery & Courier Tracker | `apple-bento` | 明暗双态 | 同城即时配送与快递实时 ETA 追踪、骑手一键联络与收货偏好指令切换、移动端订单履约时间轴状态卡 | 点击「推进进度」模拟配送节点从派件中切换至已送达、点击电话 / 消息图标触发骑手联络状态提示 |
| **MB-16** | `16-mobile-expense-reimbursement-card.html` | **移动端报销票据识别与提交卡**<br>Mobile Expense Receipt & Claim Card | `apple-bento` | 明暗双态 | 企业差旅费移动端拍照 OCR 票据识别报销、企微/钉钉审批流发起前的发票验真与科目归类、员工快速提交高铁票、酒店水单与餐费报销单 | 切换高铁票 / 差旅酒店 / 商务餐费实时更新 OCR 识别字段、点选费用科目与成本中心胶囊即时绑定归属部门 |
| **MB-17** | `17-mobile-split-bill-settlement-sheet.html` | **移动端多人分账与结算单**<br>Mobile Split-Bill & Settlement Sheet | `apple-bento` | 明暗双态 | 差旅团队聚餐与招待费用移动端快速 AA 分账、共享采购与活动物料多成员按份数分摊结算、企业微信或钉钉群内发起账单分摊收款通知 | 在均摊、按份数与固定额三种分账模式间切换、均摊模式下点选参与人自动按分精度重算且总和零误差 |
