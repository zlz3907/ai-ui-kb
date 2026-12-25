export type IdentifierKind = 'email' | 'mobile' | 'empId' | 'unknown';
export type AuthView = 'login' | 'register' | 'forgot' | 'mfa' | 'success';
export type LoginMethod = 'password' | 'otp' | 'passkey' | 'qr';
export type AuthPolicyMode = 'normal' | 'mfa_required' | 'wrong_password' | 'network_timeout';
export type PasswordLevel = 'empty' | 'weak' | 'fair' | 'strong' | 'excellent';

export interface IdentifierValidation {
  valid: boolean;
  kind: IdentifierKind;
  value: string;
  masked: string;
  errorCode: string | null;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordLevel;
  passedCount: number;
  rules: {
    minLen: boolean;
    upper: boolean;
    lower: boolean;
    digit: boolean;
    symbol: boolean;
  };
}

export interface OtpNormalizeResult {
  code: string;
  digits: string[];
  complete: boolean;
}

export interface AuthSession {
  account: string;
  displayName: string;
  orgName: string;
  workspace: string;
  method: string;
  token: string;
  issuedAt: string;
  trustDevice?: boolean;
}

export interface AuthFlowState {
  view: AuthView;
  loginMethod: LoginMethod;
  registerStep: 1 | 2;
  forgotStep: 1 | 2 | 3;
  busy: boolean;
  errorCode: string | null;
  infoCode: string | null;
  attemptsLeft: number;
  lockoutRemaining: number;
  otpCooldown: number;
  selectedWorkspace: string;
  pendingIdentifier: string;
  pendingPassword: string;
  pendingMaskedTarget: string;
  resetTicket: string | null;
  mfaChallenge: {
    challengeId: string;
    maskedTarget: string;
    account: string;
    workspace: string;
  } | null;
  trustDevice: boolean;
  session: AuthSession | null;
}

export interface AuthProvider {
  getPolicy(): AuthPolicyMode;
  setPolicy(next: AuthPolicyMode): void;
  getDemoOtp(): string;
  getDemoRecoveryCode(): string;
  signInPassword(params: { identifier: string; password: string; workspace?: string }): Promise<Record<string, any>>;
  sendOtp(params: { target: string; purpose?: 'login' | 'register' | 'forgot' }): Promise<Record<string, any>>;
  verifyOtp(params: { target: string; code: string; purpose?: 'login' | 'register' | 'forgot'; workspace?: string }): Promise<Record<string, any>>;
  verifyMfa(params: { challenge: AuthFlowState['mfaChallenge']; code: string; useRecovery?: boolean; workspace?: string }): Promise<Record<string, any>>;
  signInPasskey(params: { workspace?: string }): Promise<Record<string, any>>;
  signInQr(params: { workspace?: string }): Promise<Record<string, any>>;
  registerAccount(params: { identifier: string; password: string; orgName: string; bookCode: string; code: string }): Promise<Record<string, any>>;
  resetPassword(params: { identifier: string; newPassword: string; resetTicket: string | null }): Promise<Record<string, any>>;
}

export interface AuthFlowEngineOptions {
  provider?: AuthProvider;
  maxAttempts?: number;
  lockoutSeconds?: number;
  otpCooldownSeconds?: number;
  defaultWorkspace?: string;
  onChange?: (state: AuthFlowState) => void;
}

export interface AuthFlowController {
  getState(): AuthFlowState;
  getProvider(): AuthProvider;
  subscribe(fn: (state: AuthFlowState) => void): () => void;
  setWorkspace(workspace: string): AuthFlowState;
  setView(view: AuthView): AuthFlowState;
  setLoginMethod(method: LoginMethod): AuthFlowState;
  tick(seconds?: number): AuthFlowState;
  submitPasswordLogin(params: { identifier: string; password: string; trustDevice?: boolean }): Promise<Record<string, any>>;
  requestOtp(params: { target: string; purpose?: 'login' | 'register' | 'forgot' }): Promise<Record<string, any>>;
  submitOtpLogin(params: { identifier: string; code: string; trustDevice?: boolean }): Promise<Record<string, any>>;
  submitPasskeyLogin(params?: { trustDevice?: boolean }): Promise<Record<string, any>>;
  submitQrConfirm(params?: { trustDevice?: boolean }): Promise<Record<string, any>>;
  submitMfa(params: { code: string; useRecovery?: boolean; trustDevice?: boolean }): Promise<Record<string, any>>;
  advanceRegisterStep1(params: { identifier: string; password: string; confirmPassword: string; acceptedTerms: boolean }): Record<string, any>;
  completeRegister(params: { orgName: string; bookCode: string; code: string }): Promise<Record<string, any>>;
  startForgotStep1(params: { identifier: string }): Promise<Record<string, any>>;
  verifyForgotOtp(params: { code: string }): Promise<Record<string, any>>;
  completePasswordReset(params: { newPassword: string; confirmPassword: string }): Promise<Record<string, any>>;
  reset(): AuthFlowState;
}

export declare function validateIdentifier(raw: string): IdentifierValidation;
export declare function evaluatePasswordStrength(password: string): PasswordStrengthResult;
export declare function validateConfirmPassword(password: string, confirm: string): { valid: boolean; errorCode: string | null };
export declare function normalizeOtpInput(raw: string, length?: number): OtpNormalizeResult;
export declare function createDemoAuthProvider(options?: {
  policy?: AuthPolicyMode;
  delayMs?: number;
  demoOtp?: string;
  demoRecoveryCode?: string;
  seedPassword?: string;
}): AuthProvider;
export declare function createAuthFlowEngine(options?: AuthFlowEngineOptions): AuthFlowController;
