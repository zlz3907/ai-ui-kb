# 动效按钮与微控件组件库（`components/h5-controls/` · 18 套）

本目录收录 **18 套零依赖单文件 Buttons & Controls 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **CT-1** | `01-tactile-motion-buttons.html` | **高质感动效按钮与分段器**<br>Signature Motion Buttons & Segmented | `linear-minimal` | 明暗双态 | 核心付费 CTA、AI 生成触发器、异步提交 | 旋转流光描边按钮、加载→弹性绿勾变形提交 |
| **CT-2** | `02-hold-confirm-action-controls.html` | **长按防误触确认键与精密控件组**<br>Hold-to-Confirm & Precision Controls | `braun-industrial` | 明暗双态 | 高危运维/财务操作防误触、GPU 配额精密步进、组合 Split 发布按钮 | 长按 1.1s 液态填充确认（告别弹窗）、精密数字步进器 + 快捷档位 |
| **CT-3** | `03-copy-morph-action-buttons.html` | **一键复制变形按钮与凭证短条**<br>Copy Morph Action Buttons | `linear-minimal` | 明暗双态 | 开发者 CLI 命令一键复制、API Key 密钥掩码查看与复制、邀请链接/凭证短条分享 | 点击平滑变形为绿色弹性对勾与已复制状态并自动回弹、API 密钥脱敏掩码一键显隐切换 |
| **CT-4** | `04-dual-range-price-slider.html` | **双滑块区间范围调节器（带分布柱图）**<br>Dual-Range Price Slider with Histogram | `stripe-fintech` | 明暗双态 | 电商/酒店价格区间筛选、SaaS 套餐预算与算力配额调节、数据面板数值分布过滤 | 双拇指指针拖拽与轨道点击就近吸附、顶部 24 柱数据分布直方图实时高亮与区外灰隐 |
| **CT-5** | `05-rotary-precision-dial-knob.html` | **德系精密旋转阻尼旋钮控件**<br>Precision Rotary Dial Knob | `braun-industrial` | 明暗双态 | 音频增益/混音控制台、智能硬件温控与功率旋钮、AI 模型温度/采样率精密调参 | 支持指针拖拽旋转、滚轮微调与键盘方向键步进、29 刻度精密表盘环随角度实时点亮安全橙指示弧 |
| **CT-6** | `06-speed-dial-floating-fab.html` | **悬浮快捷菜单扇形/纵向展开按钮（Speed Dial FAB）**<br>Speed Dial Floating Action Button | `apple-bento` | 明暗双态 | 移动端主界面高频新建入口、外勤/企微 H5 快捷记录工具、画布/笔记应用悬浮操作台 | 黑曜石 FAB 点击旋转 45° 为关闭态并错峰弹簧展开子动作、支持纵向标签列表与扇形弧面两种展开布局实时切换 |
| **CT-7** | `07-reaction-vote-counter-pills.html` | **微动效表态胶囊与点赞计数群组**<br>Reaction & Vote Counter Pills | `linear-minimal` | 明暗双态 | Issue / PR / 评论区快捷表态、团队周报与更新日志互动反馈、产品需求池点赞投票计数 | 表态胶囊点击切换高亮环并触发数字上下滚动动画、独立顶赞投票器支持实时升降计数与态变反馈 |
| **CT-8** | `08-shortcut-keycap-toolbar.html` | **物理键帽快捷键工具条（Keycap Toolbar）**<br>Sculpted Shortcut Keycap Toolbar | `braun-industrial` | 明暗双态 | 效率工具与代码编辑器快捷工具栏、AI Copilot 指令快速触发条、设计软件画布快捷键引导 | 3D 立体倒角物理键帽点击下压回弹手感、真实监听键盘按键同步触发对应键帽物理凹陷动画 |
| **CT-9** | `09-multi-state-toggle-group.html` | **视图密度与排版对齐多态切换组**<br>Multi-State View & Density Toggle Group | `linear-minimal` | 明暗双态 | 表格与任务列表视图模式切换、信息密度（紧凑/标准/宽松）调节、富文本与排版工具栏对齐控制 | 视图模式（列表/看板/时间轴）图标+文字互斥切换组、信息密度（紧凑/标准/宽松）实时重排下方预览卡片间距 |
| **CT-10** | `10-nps-sentiment-rating-bar.html` | **NPS 0–10 推荐度与满意度分级选择器**<br>NPS 0–10 & Sentiment Rating Bar | `stripe-fintech` | 明暗双态 | SaaS 净推荐值 NPS 周期调研、工单完结与客服满意度评分、功能上线后微反馈浮条 | 0–10 分级网格色阶精准区分贬损者/中立者/推荐者、5 级极简矢量表情满意度选择器与 NPS 分值双向联动 |
| **CT-11** | `11-async-progress-action-bar.html` | **带进度条与可中止态的异步操作按钮组**<br>Async Progress & Abortable Action Bar | `linear-minimal` | 明暗双态 | 报表批量导出 CSV/Excel、生产配置跨节点同步、边缘函数一键构建与部署 | 按钮内嵌液态线性进度底轨与实时百分比数字跳动、运行态就地展开独立「×」中止键，点击立即中断并进入重试态 |
| **CT-12** | `12-pill-filter-bar-reset.html` | **组合条件筛选按钮栏与一键重置**<br>Composable Pill Filter Bar & Reset | `linear-minimal` | 明暗双态 | 工单/任务列表多维组合筛选、数据表格顶部紧凑过滤条、客户 CRM 与订单状态速筛 | 多维度下拉胶囊点击弹出选项菜单并支持实时多条件叠加、已选胶囊高亮并就地展示单项清除 × 按钮 |
| **CT-13** | `13-destructive-typed-confirm.html` | **高危操作输入关键字解锁按钮（GitHub Style）**<br>Destructive Typed-Confirm Unlock Button | `linear-minimal` | 明暗双态 | 云资源/生产集群永久销毁确认、Git 仓库删除或转让防误触、组织注销与不可逆账单清理 | 实时逐字符匹配校验条与错误输入即时红框提示、精确匹配资源标识后锁头图标平滑切换为解禁武装红态 |
| **CT-14** | `14-magnetic-spotlight-cta-pack.html` | **磁吸位移与指针微光高定按钮展集**<br>Magnetic Pull & Spotlight CTA Pack | `fey-dark-terminal` | 明暗双态 | 品牌官网首屏核心转化 CTA、AI 工具与开发者平台付费升级按钮、高质感作品集/设计系统按钮规范展示 | 磁吸主按钮随指针在感应场内平滑阻尼吸附并附带内层视差位移、指针微光描边按钮实时追踪光标坐标渲染极细光学高光边框 |
| **CT-15** | `15-inline-audio-waveform-player.html` | **精密音频波形与纪要联动播放条**<br>Precision Audio Waveform & Transcript Bar | `braun-industrial` | 明暗双态 | 会议录音回放与纪要时间戳联动、AI 语音质检与客服工单音频定位、播客/培训课程精密波形进度条控件 | 播放/暂停按钮推进时间轴与波形染色进度（纯本地模拟播放）、点击 36 根任意波形柱或 ±10s 按钮即时跳转播放位置 |
| **CT-16** | `16-theme-density-appearance-popover.html` | **界面外观与排版密度控制面板**<br>Appearance & Density Control Panel | `linear-minimal` | 明暗双态 | 企业工作台个性化外观与品牌主色切换面板、高密度报表与宽敞阅读视图间一键切换排版密度、设计系统 Token 调试与 CSS 变量实时导出控件 | 切换 5 组通过 WCAG 校验的强调色色板并即时渲染右侧预览、分别调节排版密度（32/40/48px）、圆角尺度（4/10/16px）与正文字号（13/14/15px） |
| **CT-17** | `17-segmented-zoom-canvas-toolbar.html` | **画布悬浮缩放与工具栏底座**<br>Floating Canvas Zoom & Tool Dock | `linear-minimal` | 明暗双态 | 在线白板、流程画布与低代码编辑器的悬浮操作条、原型设计工具底部缩放步进与网格吸附控制、GIS 地图与大图审阅台的多工具模式切换底座 | 点击或使用快捷键 V/H/R/L/C 切换 5 种画布工具、通过缩放加减步进、100% 重置与适应画布按钮实时缩放中央线框 |
| **CT-18** | `18-date-preset-compare-range-bar.html` | **BI 时间区间与同比对比工具条**<br>BI Date Range & Comparison Control Bar | `stripe-fintech` | 明暗双态 | BI 报表与经营看板顶部的快捷时间窗与对比期切换、SaaS 营收分析页切换环比上期与同比去年增幅口径、多时区运营团队统一核对统计周期起止日期 | 在 7D / 30D / 90D / QTD / YTD 五个快捷时间窗间切换、切换环比上期、同比去年或关闭对比实时刷新起止日期 |
