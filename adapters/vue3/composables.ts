/**
 * ai-ui-kb Vue 3 Composition API & Directive Adapter
 * Thin reactive layer over `../headless/interactions.js`.
 * Copy directly into your Vue 3 project (e.g. `src/composables/useAiUiKb.ts`).
 */

import { onBeforeUnmount, onMounted, ref, watch, type Directive, type Ref } from 'vue';
import {
  createTactilePress,
  createTiltShimmer,
  type HeadlessController,
  type TactilePressOptions,
  type TiltShimmerController,
  type TiltShimmerOptions,
} from '../headless/interactions.js';

/**
 * Reactive H5 tactile press composable with scroll-intent guard.
 */
export function useTactilePress(
  targetRef: Ref<HTMLElement | null>,
  options: Omit<TactilePressOptions, 'onPressChange'> = {}
) {
  const isPressed = ref(false);
  let ctrl: HeadlessController | null = null;

  const bind = (el: HTMLElement | null) => {
    ctrl?.destroy();
    ctrl = null;
    if (!el) return;
    ctrl = createTactilePress(el, {
      ...options,
      onPressChange(pressed) {
        isPressed.value = pressed;
      },
    });
  };

  onMounted(() => bind(targetRef.value));
  watch(targetRef, (next) => bind(next));
  onBeforeUnmount(() => ctrl?.destroy());

  return { isPressed };
}

/**
 * 3D shimmer & tilt composable (writes --rx, --ry, --mx, --my, --sheen CSS vars).
 */
export function useTiltShimmer(
  targetRef: Ref<HTMLElement | null>,
  options: TiltShimmerOptions = {}
) {
  let ctrl: TiltShimmerController | null = null;

  const bind = (el: HTMLElement | null) => {
    ctrl?.destroy();
    ctrl = null;
    if (!el) return;
    ctrl = createTiltShimmer(el, options);
  };

  onMounted(() => bind(targetRef.value));
  watch(targetRef, (next) => bind(next));
  onBeforeUnmount(() => ctrl?.destroy());

  return {
    reset: () => ctrl?.reset(),
  };
}

/**
 * Optional Vue directive: `<div v-tactile>` or `<div v-tactile="{ cancelDistance: 10 }">`
 */
const controllerMap = new WeakMap<HTMLElement, HeadlessController>();

export const vTactile: Directive<HTMLElement, TactilePressOptions | undefined> = {
  mounted(el, binding) {
    controllerMap.set(el, createTactilePress(el, binding.value));
  },
  unmounted(el) {
    controllerMap.get(el)?.destroy();
    controllerMap.delete(el);
  },
};
