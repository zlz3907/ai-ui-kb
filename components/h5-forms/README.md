# 表单与日期输入体系（`components/h5-forms/`）

完整覆盖现代 Web / ERP / BI / 移动 H5 表单全谱系，彻底告别丑陋的浏览器原生控件（工程逻辑推荐搭配 `Reka UI / Radix` + `VeeValidate / Zod`）。

| 编号 | 文件名 | 组件名称 | 覆盖表单原语 | 核心交互特性 |
| --- | --- | --- | --- | --- |
| **FM-1** | `01-floating-motion-form.html` | **呼吸感微交互表单** | Text Input · Segmented · Switch · Validation | 浮动标签聚焦光环、错误轻抖动 / 合法弹性绿勾校验 |
| **FM-2** | `02-smart-combobox-tags.html` | **多选标签检索器与结构化筛选条** | Multi-Select · Combobox · Filter Pills | 彩色圆点多选胶囊、键盘全控、无匹配回车新建标签、结构化快筛 |
| **FM-3** | `03-tactile-inputs-textarea.html` | **精密输入框、自适应文本域与 OTP 套件** | Currency Input · Textarea · Password · OTP | 金额千分位实时格式化、带环形字数进度条的自增 Textarea、6 位分段 OTP 自动跳格、密码强度能量条 |
| **FM-4** | `04-choice-cards-radio-checkbox.html` | **单选卡片、全选复选组、Select 与拖拽上传** | Radio Cards · Tri-State Checkbox · Select · File Upload | 卡片式 Radio、支持全选/半选（indeterminate）复选组、定制高定下拉 Select、拖拽高亮文件上传与进度条 |
| **FM-5** | `05-precision-date-range-picker.html` | **快捷区间与高质感日历范围选择器** | Date · DateRange · Time Cutoff | BI/ERP 高频快捷预设（7D/30D/Q4）、连续胶囊范围高亮日历、悬停区间预览、天数实时统计与时点微调 |
| **FM-24** | `24-multi-file-queue-uploader.html` | **多文件队列上传与断点重试管理器** | Multi-File Dropzone · Queue · Retry | 真实拖拽/选择多文件 + 四态队列（已完成/上传中/超时/等待） + 暂停/继续/重试/清空 |
