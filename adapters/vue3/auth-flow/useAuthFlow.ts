/**
 * ai-ui-kb Vue 3 Auth Flow Composable
 * Thin reactive wrapper around `../../headless/auth-flow-engine.js`.
 * Copy directly into your Vue 3 project (e.g. `src/composables/useAuthFlow.ts`).
 */

import { onBeforeUnmount, shallowRef, type ShallowRef } from 'vue';
import {
  createAuthFlowEngine,
  createDemoAuthProvider,
  evaluatePasswordStrength,
  normalizeOtpInput,
  validateConfirmPassword,
  validateIdentifier,
  type AuthFlowController,
  type AuthFlowEngineOptions,
  type AuthFlowState,
} from '../../headless/auth-flow-engine.js';

export interface UseAuthFlowReturn {
  state: ShallowRef<AuthFlowState>;
  controller: AuthFlowController;
  validateIdentifier: typeof validateIdentifier;
  evaluatePasswordStrength: typeof evaluatePasswordStrength;
  validateConfirmPassword: typeof validateConfirmPassword;
  normalizeOtpInput: typeof normalizeOtpInput;
}

export function useAuthFlow(options: AuthFlowEngineOptions = {}): UseAuthFlowReturn {
  const controller = createAuthFlowEngine({
    ...options,
    provider: options.provider ?? createDemoAuthProvider({ delayMs: 260 }),
  });

  const state = shallowRef<AuthFlowState>(controller.getState());
  const unsubscribe = controller.subscribe((next) => {
    state.value = next;
  });

  const timer = setInterval(() => {
    const cur = controller.getState();
    if (cur.lockoutRemaining > 0 || cur.otpCooldown > 0) {
      controller.tick(1);
    }
  }, 1000);

  onBeforeUnmount(() => {
    clearInterval(timer);
    unsubscribe();
  });

  return {
    state,
    controller,
    validateIdentifier,
    evaluatePasswordStrength,
    validateConfirmPassword,
    normalizeOtpInput,
  };
}
