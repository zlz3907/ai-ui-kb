/**
 * ai-ui-kb Headless Interaction Primitives (Framework-Agnostic ESM)
 * Zero dependencies. Safe for Vanilla H5, Vue 3, React, Svelte, or Web Components.
 * Spec: ../../interactions/mobile-h5-patterns.md
 */

/**
 * Detect whether the current browser supports CSS backdrop-filter.
 * @returns {boolean}
 */
export function supportsBackdropFilter() {
  if (typeof window === 'undefined' || typeof CSS === 'undefined' || !CSS.supports) {
    return false;
  }
  return (
    CSS.supports('backdrop-filter', 'blur(1px)') ||
    CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
  );
}

/**
 * Check if user prefers reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Headless tactile press feedback for Mobile H5.
 * Adds `pressedClass` on pointerdown and automatically cancels if pointer moves
 * beyond `cancelDistance` (preventing accidental press jitter while scrolling).
 *
 * @param {HTMLElement} el
 * @param {object} [options]
 * @param {number} [options.cancelDistance=8] - Pixels of movement before cancelling press
 * @param {string} [options.pressedClass='is-pressed'] - Class toggled while pressed
 * @param {(pressed: boolean) => void} [options.onPressChange] - Optional reactive callback
 * @returns {{ destroy: () => void }}
 */
export function createTactilePress(el, options = {}) {
  if (!el) return { destroy() {} };

  const {
    cancelDistance = 8,
    pressedClass = 'is-pressed',
    onPressChange,
  } = options;

  let startX = 0;
  let startY = 0;
  let active = false;

  const setPressed = (next) => {
    if (active === next) return;
    active = next;
    el.classList.toggle(pressedClass, next);
    el.setAttribute('data-kb-pressed', next ? 'true' : 'false');
    if (onPressChange) onPressChange(next);
  };

  const onPointerDown = (e) => {
    if (e.button && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    setPressed(true);
  };

  const onPointerMove = (e) => {
    if (!active) return;
    const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (dist > cancelDistance) {
      setPressed(false);
    }
  };

  const onRelease = () => setPressed(false);

  el.addEventListener('pointerdown', onPointerDown, { passive: true });
  el.addEventListener('pointermove', onPointerMove, { passive: true });
  el.addEventListener('pointerup', onRelease, { passive: true });
  el.addEventListener('pointercancel', onRelease, { passive: true });
  el.addEventListener('pointerleave', onRelease, { passive: true });

  return {
    destroy() {
      setPressed(false);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onRelease);
      el.removeEventListener('pointercancel', onRelease);
      el.removeEventListener('pointerleave', onRelease);
    },
  };
}

/**
 * Headless 3D shimmer & tilt controller using rAF batching and CSS custom properties.
 * Updates `--rx`, `--ry`, `--mx`, `--my`, `--sheen` on the target element.
 * Automatically disables when `prefers-reduced-motion: reduce` is enabled.
 *
 * @param {HTMLElement} el
 * @param {object} [options]
 * @param {number} [options.maxDeg=9] - Maximum tilt rotation angle in degrees
 * @param {number} [options.idleSheen=0] - Rest opacity for specular sheen
 * @param {number} [options.activeSheen=1] - Active opacity for specular sheen
 * @param {string} [options.tiltingClass='is-tilting'] - Class toggled while actively tilting
 * @returns {{ destroy: () => void, reset: () => void }}
 */
export function createTiltShimmer(el, options = {}) {
  if (!el || prefersReducedMotion()) {
    return { destroy() {}, reset() {} };
  }

  const {
    maxDeg = 9,
    idleSheen = 0,
    activeSheen = 1,
    tiltingClass = 'is-tilting',
  } = options;

  let rafId = 0;

  const update = (clientX, clientY) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
    const ry = (px - 0.5) * maxDeg * 2;
    const rx = (0.5 - py) * maxDeg * 2;

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      el.classList.add(tiltingClass);
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--sheen', String(activeSheen));
    });
  };

  const reset = () => {
    cancelAnimationFrame(rafId);
    el.classList.remove(tiltingClass);
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--sheen', String(idleSheen));
  };

  const onMove = (e) => update(e.clientX, e.clientY);

  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerdown', onMove, { passive: true });
  el.addEventListener('pointerleave', reset, { passive: true });
  el.addEventListener('pointerup', reset, { passive: true });
  el.addEventListener('pointercancel', reset, { passive: true });

  return {
    reset,
    destroy() {
      reset();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onMove);
      el.removeEventListener('pointerleave', reset);
      el.removeEventListener('pointerup', reset);
      el.removeEventListener('pointercancel', reset);
    },
  };
}
