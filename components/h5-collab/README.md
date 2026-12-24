# 协同办公与看板组件库（`components/h5-collab/` · 18 套）

本目录收录 **18 套零依赖单文件 Collab & Workflows 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **CL-1** | `01-compact-kanban-board.html` | **紧凑型敏捷看板泳道**<br>Compact Kanban Board | `linear-minimal` | 明暗双态 | 敏捷迭代看板、研发任务流转、企微/移动端项目跟踪 | 优先级胶囊筛选、点击卡片左右箭头跨泳道流转 |
| **CL-2** | `02-weekly-schedule-calendar.html` | **团队周日程排班与冲突视图**<br>Weekly Schedule & Conflict Grid | `swiss-editorial` | 明暗双态 | 团队周日程、会议冲突检测、排班与评审预约 | 成员胶囊筛选、冲突角标高亮识别 |
| **CL-3** | `03-team-chat-thread-widget.html` | **实时协同讨论串与已读回执**<br>Team Chat Thread & Read Receipts | `linear-minimal` | 明暗双态 | 工单讨论串、设计评审评论、审批协同沟通 | 点击消息引用回复、Emoji 表态胶囊增减切换 |
| **CL-4** | `04-meeting-action-extractor.html` | **会议纪要与待办行动项拆解卡**<br>Meeting Action Extractor | `stripe-fintech` | 明暗双态 | AI 会议总结、周会行动项追踪、跨部门评审纪要 | 勾选完成实时推进进度条、点击责任人胶囊循环改派 |
| **CL-5** | `05-okr-alignment-tree.html` | **OKR 目标与关键结果置信度树**<br>OKR Alignment & Confidence Tree | `apple-bento` | 明暗双态 | 季度 OKR 复盘、目标加权进度追踪、管理层周报对齐 | 折叠/展开 Objective 目标树、拖动 KR 滑块实时加权计算父级百分比 |
| **CL-6** | `06-team-decision-poll-card.html` | **团队投票决策卡**<br>Team Decision Poll Card | `fey-dark-terminal` | 明暗双态 | 技术方案投票、群聊快速决策、迭代需求表决 | 点击选项平滑渲染占比条、单选/多选模式实时切换 |
| **CL-7** | `07-approval-inbox-queue.html` | **审批待办队列收件箱**<br>Approval Inbox Queue | `stripe-fintech` | 明暗双态 | 移动 OA 审批、预算与采购放行、高管待办清零收件箱 | 输入可选审批意见并同意/驳回、处理后自动流转下一条待办 |
| **CL-8** | `08-shared-asset-vault.html` | **团队文件资产库**<br>Shared Asset Vault | `apple-bento` | 明暗双态 | 项目文件资产库、设计规范与文档分享、文件权限快捷切换 | 网格/列表视图切换、文件类型筛选与实时关键词搜索 |
| **CL-9** | `09-issue-triage-quick-row.html` | **Linear 风格工单快速分诊行**<br>Issue Triage Quick Row | `linear-minimal` | 明暗双态 | 缺陷分诊收件箱、工单定级派单、高密度研发任务列表 | 点击优先级 P0-P3 即时循环切换、点击状态或经办人直接改派 |
| **CL-10** | `10-daily-standup-checkin.html` | **异步站会打卡流**<br>Daily Standup Check-in Feed | `swiss-editorial` | 明暗双态 | 远程团队异步站会、每日进度打卡、阻塞风险速览 | 开启/关闭仅看阻塞项开关、展开快速提交本人昨日/今日/阻塞打卡 |
| **CL-11** | `11-capacity-workload-matrix.html` | **成员排期负荷率矩阵**<br>Capacity & Workload Matrix | `fey-dark-terminal` | 明暗双态 | 迭代人力排期、团队负荷预警、资源分配平衡 | 绿/琥珀/红三阶热力负荷着装、点击任意成员-周次单元格进行 ±10% 负荷微调 |
| **CL-12** | `12-feature-upvote-roadmap.html` | **需求池投票与路线图状态板**<br>Feature Upvote & Roadmap Board | `linear-minimal` | 明暗双态 | SaaS 公开路线图、用户需求池投票、产品迭代透明度公示 | 点击投票按钮即时增减并按票数实时重排、按规划中/开发中/已发布状态筛选 |
| **CL-13** | `13-doc-version-history-drawer.html` | **文档版本历史与快照对比**<br>Document Version History & Snapshot Restore | `swiss-editorial` | 明暗双态 | 知识库 / Wiki 文档多版本快照回溯、技术规范与合同条款修订高亮对比、团队协作文档一键恢复与撤销保护 | 点击或使用上下方向键切换 5 个历史快照，实时刷新左侧正文、切换「高亮修订 / 纯净预览」查看行内新增与删改标记 |
| **CL-14** | `14-oncall-rotation-escalation-schedule.html` | **团队值班轮换与告警升级排班表**<br>On-Call Rotation & Escalation Schedule | `linear-minimal` | 明暗双态 | SRE 与平台研发团队周值班轮换排班、临时换班与紧急测试寻呼演练、多级告警未响应自动升级策略展示 | 点击「临时换班」一键互换今日主值班与备班人员、点击排班表任意日期槽位轮换当班负责人 |
| **CL-15** | `15-release-notes-changelog-publisher.html` | **版本更新日志与发布卡片**<br>Release Notes & Changelog Publisher | `linear-minimal` | 明暗双态 | SaaS 产品版本更新日志与客户公告发布、研发团队 Sprint 发版说明整理与归档、面向外部订阅者的 Markdown 变更记录推送 | 左侧版本时间线切换 v2.8.0 / v2.7.4 / v2.7.0、按全部 / 新增 / 优化 / 修复标签筛选变更条目 |
| **CL-16** | `16-meeting-rsvp-time-slot-poll.html` | **多人会议时间投票与时段锁定卡**<br>Meeting Time-Slot Poll & Lock Card | `linear-minimal` | 明暗双态 | 跨部门评审会候选时间投票与最佳时段推荐、协同办公日程冲突协调与最终会议锁定、项目周会全员 RSVP 出勤率矩阵 | 点击「你的投票」行内任意时段在可行 / 待定 / 不可行间循环切换、实时重算每列参会得分并自动高亮推荐最佳时段 |
| **CL-17** | `17-milestone-launch-readiness-checklist.html` | **发布就绪度与跨团队签核清单**<br>Launch Readiness & Sign-Off Checklist | `linear-minimal` | 明暗双态 | 大版本上线前的研发、测试、安全与合规联合签核门禁、产品 Go/No-Go 评审会实时追踪各职能完成度、灰度放量前的回滚预案、监控告警与文档验收 | 点击任一检查项在待签核与已签核状态间切换并实时更新进度条、在全部、待签核与已签核三组筛选标签间快速定位阻塞项 |
| **CL-18** | `18-pr-code-review-checks-card.html` | **PR 代码评审与 CI 门禁合并卡**<br>PR Code Review & CI Checks Gate Card | `linear-minimal` | 明暗双态 | 研发协作平台 Pull Request 评审状态与合并门禁面板、自动化测试、类型检查与安全扫描 CI 结果追踪、多评审人会签与失败检查一键重跑后解锁合并 | 点击两位评审人胶囊切换已批准或待评审会签状态、点击失败的视觉回归检查右侧重跑按钮即时切换为通过 |
