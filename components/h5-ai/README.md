# AI 专属组件组件库（`components/h5-ai/` · 21 套）

本目录收录 **21 套零依赖单文件 AI-Native UI 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 `?theme=dark` 与 `postMessage` 明暗双态（标记「暗色专属」除外）、`?embed=1` 紧凑嵌入与 `?phone=1` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。

> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。

| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |
| --- | --- | --- | --- | --- | --- | --- |
| **AI-1** | `01-ai-thinking-stream.html` | **AI 流式思考与引用回复**<br>AI Streaming & Reasoning Bubble | `linear-minimal` | 明暗双态 | AI 对话助手、深度思考链、RAG 引用溯源 | 可折叠思考时间轴、逐字流式重播 |
| **AI-2** | `02-ai-multimodal-composer.html` | **AI 多模态底部输入栏**<br>AI Multimodal Prompt Bar | `linear-minimal` | 明暗双态 | 移动端 AI 入口、语音提问、图文多模态对话 | 深度思考/联网模式胶囊、附件芯片移除 |
| **AI-3** | `03-ai-shimmer-skeleton.html` | **AI 流光生成骨架屏过渡**<br>AI Shimmer Skeleton Reveal | `linear-minimal` | 明暗双态 | AI 摘要生成、智能周报加载、多阶段 Agent 等待态 | 斜向极光流光骨架、三阶段语义进度胶囊 |
| **AI-4** | `04-agent-collab-board.html` | **AI 员工协同项目管理看板**<br>AI Agent Team Collaboration Board | `linear-minimal` | 明暗双态 | 企业微信自建应用、AI 员工多 Agent 调度、人工审批放行 | 待审批/运行中状态筛选、批准放行接续推进 |
| **AI-5** | `05-ai-diff-hunk-reviewer.html` | **AI 代码/文本 Diff 逐块采纳审阅器**<br>AI Diff Hunk Reviewer | `linear-minimal` | 明暗双态 | AI 编程助手代码改动逐块审阅、合同/公文 AI 修订对比采纳、配置变更审批 Diff 面板 | 逐块点击采纳/拒绝并实时更新待审计数、一键全部采纳与单块撤销还原 |
| **AI-6** | `06-tool-call-trace-timeline.html` | **Agent 工具调用链路追踪卡（Tool-Call Trace）**<br>Agent Tool-Call Trace Timeline | `linear-minimal` | 明暗双态 | AI Agent 多工具编排过程透明化、MCP/Function Calling 执行日志排查、BI 问数 SQL 与预算核验链路展示 | 逐节点手风琴展开 JSON 入参与出参、一键重播执行链路并实时刷新毫秒耗时 |
| **AI-7** | `07-model-param-switcher.html` | **大模型切换与推理参数调控浮板**<br>Model & Parameter Switcher | `linear-minimal` | 明暗双态 | AI 工作台模型路由切换面板、Prompt 实验室推理参数微调、企业 AI 网关速度与成本权衡配置 | 多模型卡片单选切换并动态更新延迟与成本估算、Temperature/Top-P/Max Tokens 精密滑块调节 |
| **AI-8** | `08-inline-ai-copilot-bar.html` | **文档划词悬浮 AI 润色工具条**<br>Inline AI Copilot Bar | `swiss-editorial` | 明暗双态 | 协作文档划词 AI 改写与翻译、企微/邮件正文行内润色助手、汇报材料一键精简与要点提炼 | 点选文档段落唤起悬浮 AI 指令条、点击精简/正式汇报/提炼要点/翻译实时改写正文 |
| **AI-9** | `09-multi-model-arena-compare.html` | **双模型响应盲测对比竞技场（Model Arena）**<br>Multi-Model Arena Compare | `linear-minimal` | 明暗双态 | 企业大模型选型盲测评测平台、Prompt 版本 A/B 效果对比、RAG 检索策略双路输出投票 | 切换不同业务评测题并列审阅双模型回复、点击 A 更好/平局/B 更好投票并揭晓隐藏模型身份 |
| **AI-10** | `10-ai-artifact-split-preview.html` | **对话与右侧 Artifact 产物双栏工作区**<br>AI Artifact Split Preview Workspace | `linear-minimal` | 明暗双态 | Claude Artifacts 风格对话与活体产物双栏联动、AI 报表/原型组件迭代工作台、代码预览与版本回溯工作区 | 点击左侧对话版本卡切换 v1/v2 产物渲染、右侧顶栏实时切换预览渲染与源码视图 |
| **AI-11** | `11-prompt-template-gallery.html` | **业务 Prompt 模板库与变量填空卡**<br>Prompt Template Gallery & Variable Builder | `linear-minimal` | 明暗双态 | 企业内部 Prompt 资产库与变量装配器、业务部门零门槛 AI 提效模板中心、企微 AI 助手快捷指令表单 | 按业务分类胶囊筛选 Prompt 模板卡片、实时填写 {{变量}} 槽位并在右侧高亮渲染组装结果 |
| **AI-12** | `12-ai-confidence-guardrail-card.html` | **AI 输出置信度、幻觉校验与安全护栏卡**<br>AI Confidence & Guardrail Card | `linear-minimal` | 明暗双态 | 金融/法务/医疗高合规 AI 输出可信度审计、RAG 事实溯源与幻觉率监控面板、敏感 PII 脱敏开关与人工接管流转卡 | 切换高可信/待复核/高风险三种安全护栏态并驱动弧形仪表盘、切换 PII 自动脱敏开关实时遮蔽手机号与合同号 |
| **AI-13** | `13-context-token-budget-bar.html` | **上下文 Token 预算分段监控条**<br>Context Token Budget Bar | `linear-minimal` | 明暗双态 | AI IDE 上下文窗口实时配额监控、MCP 工具集注入开销诊断与裁剪、长对话自动摘要压缩与 Token 回收 | 切换冗长工具定义开关实时增减 Tools Token 占比、点击自动摘要压缩释放历史上下文并计算节省费用 |
| **AI-14** | `14-multi-agent-swarm-graph.html` | **多智能体协作任务拓扑图**<br>Multi-Agent Swarm Graph | `linear-minimal` | 明暗双态 | 代码生成-检索-安全审计多 Agent 并行工作流、深度研究任务拆分与执行耗时可观测性面板、多角色智能体失败节点定位与执行日志回放 | 点击启动编排触发 Orchestrator 扇出至三个子 Agent 并行动画、点击任意节点筛选查看该智能体职责与实时耗时日志 |
| **AI-15** | `15-rag-citation-source-drawer.html` | **RAG 行内角标与溯源切片面板**<br>RAG Citation & Source Drawer | `swiss-editorial` | 明暗双态 | 企业知识库 RAG 问答行内引用核验、财报/合同检索切片页码与相似度展示、高合规问答证据一键复制与逐句高亮 | 点击回答中 [1] [2] [3] 行内角标高亮对应论断与溯源切片卡、点击溯源切片反向定位正文中的对应引用句 |
| **AI-16** | `16-voice-realtime-orb.html` | **实时语音 AI 声波呼吸球**<br>Realtime Voice AI Orb | `braun-industrial` | 暗色专属 | 实时语音助手全双工状态球与声波反馈、车载/移动端免提语音对话打断控制、低延迟语音 Agent RTT 与电平可视化 | 切换 Listening / Thinking / Speaking 三种声学状态改变呼吸球形态、实时驱动 16 频段 EQ 声波条响应语音能量 |
| **AI-17** | `17-semantic-hybrid-search.html` | **语义+关键词混合检索权重台**<br>Semantic Hybrid Search | `linear-minimal` | 明暗双态 | RAG 检索策略台 Alpha 权重在线调参、文档搜索结果双通道相关性归因展示、精准术语检索与语义泛化检索即时对比 | 拖动 BM25 / Vector 权重滑块（0%–100%）实时重算融合分并动态重排 5 篇文档、在搜索框输入关键词触发字面命中加权高亮 |
| **AI-18** | `18-eval-rubric-scorecard.html` | **AI 模型评测评分卡与回归门禁**<br>AI Eval Rubric Scorecard | `linear-minimal` | 明暗双态 | Candidate 与 Baseline 模型多维基准对比、忠实度/结构化格式/P95 延迟/单千次成本门禁校验、多候选快照切换与上线阻断原因定位 | 切换 3 个候选模型快照查看 PASS 与 BLOCKED 门禁结论变化、对比 Faithfulness / Format / Latency / Cost 四维基线差值 |
| **AI-19** | `19-ai-multi-session-chat-shell.html` | **多会话 AI 对话工作台壳层**<br>Multi-Session AI Chat Workspace | `linear-minimal` | 明暗双态 | 企业级 AI Copilot 独立对话应用、研发排查与运维诊断助手工作台、多任务并发对话与会话历史管理 | 真实分块流式输出与随时停止生成（支持 prefers-reduced-motion）、左侧会话实时检索、置顶/删除与 5 秒撤销恢复条 |
| **AI-20** | `20-rag-knowledge-chunk-manager.html` | **RAG 知识库文档切片与索引管理台**<br>RAG Knowledge Ingestion & Chunk Manager | `linear-minimal` | 明暗双态 | 企业私有知识库文档导入与向量化监控、RAG 切片粒度（Chunk Size / Overlap）调优台、召回质量排查与低质切片手动禁用 | 切换 Chunk 大小（512 / 1024）与重叠窗口（64 / 128）动态重算切片数量、左侧文档列表支持选中切换、模拟导入新文档与重建索引状态推进 |
| **AI-21** | `21-ai-guardrail-pii-redaction-preview.html` | **AI 护栏与敏感信息脱敏预览器**<br>AI Guardrail & PII Redaction Inspector | `linear-minimal` | 明暗双态 | 企业 LLM 网关送模前 PII 敏感实体自动识别与脱敏、客服工单、合同与 HR 数据接入 RAG 前的隐私合规检查、安全团队演示不同脱敏规则策略对 Prompt 上下文的影响 | 切换客服工单、财务合同与人事入职三组真实语料场景、按手机号、银行卡号、邮箱地址与证件号四类实体开关实时重算脱敏 |
