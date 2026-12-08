# Mobile H5 Interaction Patterns & Compatibility Spec

> 移动端 H5 触控按压、3D 微光倾斜与毛玻璃跨端兼容工程规范。
> 适用于微信内置浏览器（WKWebView / X5）、iOS Safari、Android Chrome 及 Hybrid App WebView。

---

## 1. H5 触控按压反馈（Touch Press Feedback）

### 为什么不能只写 `:active`？
1. **iOS Safari 延迟与失效**：在未绑定 `touchstart` 的元素上，iOS Safari 可能完全不触发 `:active` 伪类。
2. **滑动误触发**：手指在卡片上准备上下滚动时，纯 `:active` 会造成卡片反复闪缩，体感廉价。
3. **默认灰色高亮遮罩**：WebKit 默认 `-webkit-tap-highlight-color` 会在圆角卡片外画出难看的矩形灰框。

### 标准 CSS 基准

```css
.h5-pressable {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation; /* 消除双击缩放延迟，保留原生垂直滚动 */
  user-select: none;
  -webkit-user-select: none;
  will-change: transform;
  transition:
    transform var(--kb-duration-fast, 160ms) var(--kb-ease-spring-snappy, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow var(--kb-duration-fast, 160ms) var(--kb-ease-tactile, cubic-bezier(0.4, 0, 0.2, 1));
}

.h5-pressable.is-pressed {
  transform: scale(0.97);
}
```

### 防滑动误触的 Pointer 事件实现（推荐）

当手指移动超过 `8px`（判定为滚动意图）或触发 `pointercancel` 时立即取消按压态：

```js
function bindTactilePress(el, { cancelDistance = 8 } = {}) {
  let startX = 0;
  let startY = 0;
  let active = false;

  el.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    active = true;
    el.classList.add('is-pressed');
  });

  el.addEventListener('pointermove', (e) => {
    if (!active) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > cancelDistance) {
      active = false;
      el.classList.remove('is-pressed');
    }
  });

  const release = () => {
    active = false;
    el.classList.remove('is-pressed');
  };

  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}
```

### 按压反馈参数对照表

| 组件类型 | 按压缩放 `scale` | 阴影变化 | 时长 | 曲线 |
| --- | --- | --- | --- | --- |
| 常规大卡片（340px+） | `0.97` | 投影收敛 20% | `140–160ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| 紧凑按钮 / Chip | `0.94–0.95` | 轻微提亮或下陷 | `90–120ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| 轻浮雕陶瓷控件 | `0.985` | 外凸阴影切内凹阴影 | `150ms` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| 新粗野主义卡片/按钮 | 不缩放，位移 `translate(4px, 4px)` | 硬投影从 `6px 6px` 缩至 `2px 2px` | `90ms` | `linear` / `ease-out` |

---

## 2. 3D 微光倾斜交互（3D Shimmer & Tilt）

适用于**曜石黑金会员卡、毛玻璃沉浸卡、限量数字藏品/通行证**等高价值视觉卡片。

### 核心视觉结构
1. **3D 透视容器**：`perspective(960px)`，子卡片启用 `transform-style: preserve-3d`。
2. **镜面扫光层（Specular Sheen）**：使用 `radial-gradient` 绑定 CSS 变量 `--mx` / `--my`（范围 `0%`–`100%`），通过 `mix-blend-mode: soft-light` 或 `screen` 实现金属/玻璃反光。
3. **节流与回弹**：所有坐标更新必须经过 `requestAnimationFrame` 合帧；离手后平滑回正至 `rotateX(0deg) rotateY(0deg)`。

### CSS 模板

```css
.tilt-stage {
  perspective: 960px;
}

.tilt-card {
  position: relative;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.tilt-card.is-tilting {
  transition: transform 60ms linear;
}

.tilt-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: var(--sheen-opacity, 0);
  background: radial-gradient(
    circle 220px at var(--mx, 50%) var(--my, 50%),
    rgba(255, 255, 255, 0.32),
    rgba(255, 255, 255, 0.08) 42%,
    transparent 72%
  );
  transition: opacity 280ms ease;
}
```

### 跨端 Pointer + Reduced Motion 安全脚本

```js
function bindTiltShimmer(card, { maxDeg = 9 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rafId = 0;

  const update = (clientX, clientY) => {
    const rect = card.getBoundingClientRect();
    const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
    const ry = (px - 0.5) * maxDeg * 2;
    const rx = (0.5 - py) * maxDeg * 2;

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      card.classList.add('is-tilting');
      card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--sheen-opacity', '1');
    });
  };

  const reset = () => {
    cancelAnimationFrame(rafId);
    card.classList.remove('is-tilting');
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--sheen-opacity', '0');
  };

  card.addEventListener('pointermove', (e) => update(e.clientX, e.clientY));
  card.addEventListener('pointerdown', (e) => update(e.clientX, e.clientY));
  card.addEventListener('pointerleave', reset);
  card.addEventListener('pointerup', reset);
  card.addEventListener('pointercancel', reset);
}
```

### 陀螺仪增强注意事项（Mobile Gyroscope）
- iOS 13+ 要求必须在**用户手势回调**中调用 `DeviceOrientationEvent.requestPermission()`，绝不可在页面加载时静默调用。
- 陀螺仪倾斜角必须做**低通滤波（Low-pass filter）**与夹逼限制（`[-maxDeg, maxDeg]`），避免手抖导致画面眩晕。
- 默认优先使用 Pointer 交互 + 周期微弱环境扫光，陀螺仪作为可选增强开关。

---

## 3. 毛玻璃跨端兼容规范（Glassmorphism Compatibility Spec）

### 四层结构公式（缺一不可）
真正高级的毛玻璃不是单纯 `backdrop-filter: blur(16px)`，而是由以下 4 层组成：
1. **半透明底色**：暗底推荐 `rgba(255, 255, 255, 0.12–0.20)`；亮底推荐 `rgba(255, 255, 255, 0.62–0.78)`。
2. **模糊 + 饱和度提亮**：`blur(16px) saturate(180%)`（不加 `saturate` 在彩色背景上容易发灰发脏）。
3. **高光描边与顶边内反光**：`border: 1px solid rgba(255, 255, 255, 0.26)` + `inset 0 1px 0 rgba(255, 255, 255, 0.38)`。
4. **降级兜底**：对低端 Android WebView / 省电模式不支持 `backdrop-filter` 的环境提供高可读半实底。

### 渐进增强标准写法

```css
.glass-panel {
  /* 1. 降级兜底：确保不支持 backdrop-filter 时文字依然清晰 */
  background: rgba(20, 24, 38, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    0 24px 48px -12px rgba(3, 7, 18, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.36);
  isolation: isolate;
  transform: translateZ(0); /* 修复 Safari 圆角裁剪与合成层闪烁 */
}

@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-panel {
    background: linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.22) 0%,
      rgba(255, 255, 255, 0.08) 100%
    );
    -webkit-backdrop-filter: blur(18px) saturate(180%);
    backdrop-filter: blur(18px) saturate(180%);
  }
}
```

### 避坑清单（Safari / 微信 WebView / Android）

| 问题现象 | 根本原因 | 解决方案 |
| --- | --- | --- |
| Safari 上毛玻璃失效 | 缺少 `-webkit-backdrop-filter` 前缀，或父级同时设置了 `overflow: hidden` 与 `filter` | 同时写 `-webkit-backdrop-filter` 与标准属性；为卡片设置 `isolation: isolate` |
| 滚动列表卡顿掉帧 | 视口内同时存在 >3 个大面积 `backdrop-filter` | 列表页仅对顶部导航栏/主视觉卡使用真毛玻璃，次级卡片改用半透明渐变或预模糊背景图 |
| 文字对比度不足 | 背景高光色块恰好滚到白色文字下方 | 在毛玻璃底色上叠加 `rgba(10, 14, 24, 0.28)` 暗纱层，确保正文对比度 ≥ 4.5:1（WCAG AA） |
| 圆角边缘毛刺溢出 | GPU 合成层裁剪异常 | 添加 `overflow: hidden; transform: translateZ(0);` |

---

## 4. 移动端 H5 通用工程底线

- **视口高度**：全屏容器优先 `min-height: 100dvh`（并写 `min-height: 100vh` 兜底），避免 iOS Safari 底部工具栏遮挡。
- **安全区适配**：底部悬浮操作栏必须预留 `padding-bottom: calc(16px + env(safe-area-inset-bottom))`。
- **触控热区**：所有可点击图标、关闭按钮、标签切换热区不小于 `44px × 44px`（视觉可小，点击热区通过 padding 补齐）。
- **等宽数字**：价格、倒计时、进度百分比、会员编号统一开启 `font-variant-numeric: tabular-nums`，避免跳动抖动。
- **仅动画合成属性**：高频交互只操作 `transform` 与 `opacity`，严禁在动画帧中修改 `width`、`height`、`top`、`left`、`box-shadow` 引发重排重绘。
- **无障碍动效降级**：始终提供 `@media (prefers-reduced-motion: reduce)`，关闭旋转、扫光与弹性缩放。
