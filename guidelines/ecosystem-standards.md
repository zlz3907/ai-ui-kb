# 生态选型与高质感标准推荐（Ecosystem & Craft Standards）

> 原则：**不重复造轮子，但绝不妥协视觉与交互审美**。
> `ai-ui-kb` 负责锁死「视觉材质、设计变量、布局张力与物理微动效」；涉及 5,000+ 图标、复杂表格虚拟滚动、表单 Schema 校验或复杂统计图表时，推荐采用以下 **Headless（无样式逻辑内核）+ `ai-ui-kb` 视觉皮肤** 的黄金组合。

---

## 1. 图标库标准推荐（Icons）

不要手画几千个图标，也**绝对禁止在一个项目里混用两套不同线宽/圆角风格的图标库**，更禁止在正式 B 端/BI 界面里用系统 Emoji 充当功能图标。

| 推荐级别 | 图标库 | 视觉气质与特征 | 最佳搭配流派 | 工程接入（Vue 3 / React） |
| --- | --- | --- | --- | --- |
| **首选主力** | **Tabler Icons** (`@tabler/icons-vue`) | 工业精准、24px 网格、支持 `stroke="1.5"` 极细锐利线框，覆盖 5,800+ ERP/BI/运维图标 | **ERP 工作台 (`TPL-1`)、企微应用 (`TPL-2`)、德系工业 (`TPL-4`)** | `pnpm add @tabler/icons-vue` |
| **极简克制** | **Lucide** (`lucide-vue-next` / `lucide-react`) | Linear / Vercel / shadcn 御用，几何感克制、圆润端点、树摇极小 | **Fey 金融终端 (`TPL-3`)、⌘K 命令面板 (`FX-2`)、瑞士编辑 (`TPL-5`)** | `pnpm add lucide-vue-next` |
| **空间层次** | **Phosphor Icons** (`@phosphor-icons/vue`) | 独家 **6 种字重（含 `duotone` 双色半透明）**，空间层次与质感拉满 | **Apple Spatial Bento (`TPL-6`)、AI 协同 (`AI-1~4`)、毛玻璃卡片** | `pnpm add @phosphor-icons/vue` |
| **统一按需** | **Iconify** (`unplugin-icons`) | 编译期按需打包任意图标集为内联 SVG，零运行时负担 | 多项目统一图标底座 | `pnpm add -D unplugin-icons` |
| **国旗地区** | **flag-icons / circle-flags** (`flag-icons` / `@iconify-json/circle-flags`) | ISO 3166 标准 4:3 矩形 / 极简圆形 SVG 国旗，规避 Windows 系统国旗 Emoji 退化为 `CN`/`US` 字母的兼容缺陷 | **语言切换器 · 国际区号 (`FM-8`) · 多币种财资 (`CM-5`)** | `pnpm add flag-icons` 或 `@iconify-json/circle-flags` |

**图标视觉铁律**：
- 全局锁定统一线宽：**B 端高密度用 `stroke-width: 1.5`**，移动端 H5 用 `1.75`；
- 按钮内图标与文字间距固定 `--kb-space-1`（`4px`）或 `--kb-space-2`（`8px`），图标加 `flex-shrink: 0`；
- 状态小圆点（6–8px）优先于花哨的彩色实心图标，保持画面高信噪比。
- **严禁用系统国旗 Emoji 替代国旗图标**：Windows Chrome/Edge 不渲染国旗 Emoji（会退化为 `CN`/`US` 字母）。语种 ≤ 10 个时可直接零依赖内联极简 SVG 国旗；全球多国场景走 `flag-icons` / `circle-flags` + `Iconify` 按需打包，并统一加 `1px solid var(--kb-border)` 细边框保护日本/俄国/印尼等白底国旗边界。

---

## 2. 表格库推荐（Headless Logic + `ai-ui-kb` 视觉壳）

传统 UI 库表格（Element / AntD 默认样式）往往边框厚重、行高僵硬、缺少键盘导航与行内编辑流畅感；而在国内重度 ERP（尤其是从 **DevExpress WinForms XtraGrid** 迁往 Web 的项目）中，老客户高度依赖**拖拽列分组、分组小计切换、列自定义、同值合并、高级树状 Filter Editor 与十万行紧凑科目树**。

- **按复杂度分 3 档选内核**：
  1. **通用高质感 SaaS / BI 表（首选）**：**`@tanstack/vue-table` / `@tanstack/react-table` (TanStack Table v8)** + `@tanstack/vue-virtual`
     - 完全无样式（Headless），原生支持多列排序、分组聚合（Group By）、列显隐/顺序、固定列与虚拟滚动。
  2. **重度国内 ERP（Vue 3 替代 DevExpress 性价比首选）**：**`vxe-table` v4**（开源/企业版）
     - 原生覆盖行内编辑、列宽拖拽、列设置（显隐/顺序/固定列）、单元格合并、树形虚拟表格、表尾汇总与 Excel 级键盘体验，用 `tokens.css` 覆写其默认样式即可摆脱老旧灰框感。
  3. **跨框架金融/超重型 DevExpress 同级旗舰**：**`AG Grid Enterprise`**（或商业版 `DevExtreme DataGrid`）
     - 开箱即带拖拽列头 Row Grouping、动态聚合切换（SUM/AVG/COUNT/MIN/MAX）、Column Chooser 侧面板与高级 Filter Builder。
- **视觉皮肤与交互基准套用**：
  - **DevExpress 风格拖拽分组 + 动态汇总 + 同值合并超级表** → 套 **`DV-25`** & **`TPL-15`**（完整 ERP 单据工作台）
  - **大数据量紧凑型会计科目 / 商品分类树** → 套 **`DV-26`**（24–28px 紧凑行高 + 路径搜索展开 + 三态勾选余额汇总）
  - **16 运算符树状嵌套高级筛选器（Filter Editor）** → 套 **`FM-23`**（`And / Or / Not` 嵌套树 + `Begins with / Between / Is any of` 16 种运算符）
  - **ERP 批处理审批台账 / 行内编辑透视表 / 固定首列财务账单** → 套 **`DV-5`** / **`DV-4`** / **`DV-7`**

---

## 3. 表单与复杂交互控件推荐（Forms & Headless Primitives）

复杂表单的痛点不在样式，而在**键盘无障碍、焦点管理、弹窗视口防溢出与异步校验**。

- **无障碍底层原语**：
  - Vue 3：**`Reka UI`**（原 Radix Vue，shadcn-vue 底层内核）— 接管 Dialog / Popover / ContextMenu / Combobox / Select 的键盘与焦点管理；
  - React：**`Radix UI`** 或 **`Base UI`**。
- **表单校验内核**：**`VeeValidate` + `Zod`**（Vue 3）或 **`React Hook Form` + `Zod`**（React）。
- **视觉皮肤套用**：
  - 呼吸浮动标签输入与实时校验动效 → 套 **`CT-2`**
  - 多选标签检索 Combobox / 筛选条件胶囊 → 套 **`CT-3`**
  - 长按防误触危险按钮 / 精密步进器 / Split Button → 套 **`CT-4`**
  - 玻璃右键菜单 / 防溢出 Popover / 弹簧确认弹窗 → 套 **`OV-4`**

---

## 4. 图表与数据可视化推荐（BI & Telemetry Charts）

- **轻量微图 / 标志性可视化（首选自研内联 SVG）**：
  - Sparkline、同心三环（`TPL-6`）、瀑布利润桥（`TPL-5`）、点阵 LED 热力阵（`TPL-4`）、70 节点拓扑（`DV-1`）——**直接用零依赖内联 SVG**，帧率最高、风格 100% 统一、无包体积负担。
- **复杂多维 BI 报表**：
  - **`Apache ECharts 5+`**（国内 BI/大屏生态最强），但**必须关闭默认花哨配色**，强制注入 `tokens/tokens.css` 的 **`--kb-chart-1..6`** 色板、去掉多余 `splitLine`、开启 `tabular-nums` 等宽 Tooltip 与十字准线。
  - 极简 SaaS 折线/面积图备选：**`Unovis`** 或 **`Visx` / `Observable Plot`**。

---

## 5. 动效与字体标准推荐（Motion & Typography）

- **微动效库**：
  - 90% 交互直接用 `tokens/tokens.css` 的 CSS 弹簧曲线（`--kb-ease-out-expo` / `--kb-ease-spring-bouncy`）+ `adapters/headless/interactions.js`；
  - 涉及列表重排（FLIP）或共享元素过渡时，引入 **`motion-v`**（Motion for Vue）或 **`@formkit/auto-animate`**。
- **字体栈组合**：
  - 零加载延迟默认栈：`-apple-system, "SF Pro Display", "PingFang SC"`（见 `--kb-font-sans`）；
  - 追求极致独立品牌感时：英文数字主字体 **`Geist` / `Inter`** + 等宽数据字体 **`JetBrains Mono` / `IBM Plex Mono`** + 中文衬线标题 **`Noto Serif SC`**（仅用于 `TPL-5` 等编辑风场景）。
