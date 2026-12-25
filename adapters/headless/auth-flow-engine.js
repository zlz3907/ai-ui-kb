/**
 * ai-ui-kb Headless Auth Flow Engine (Framework-Agnostic ESM)
 * Zero dependencies. Safe for Vanilla H5, Vue 3, React, Svelte, Electron, or Tauri.
 *
 * Covers the complete enterprise authentication lifecycle:
 * - Login (Password / OTP / Passkey / QR)
 * - 2-Step Workspace Registration (Credentials + Strength -> Org Provisioning + OTP)
 * - 3-Step Password Recovery (Identify -> 6-Digit OTP -> Strong Reset)
 * - MFA 2FA Challenge (TOTP / Recovery Code)
 * - Brute-Force Rate-Limit Lockout, Resend Cooldown & Deterministic `tick()`
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_RE = /^1[3-9]\d{9}$/;
const EMP_ID_RE = /^[A-Za-z0-9_-]{3,20}$/;

/**
 * Validate and classify a login identifier (email, mobile, or employee ID).
 * @param {string} raw
 */
export function validateIdentifier(raw) {
  const value = String(raw ?? '').trim();
  if (!value) {
    return { valid: false, kind: 'unknown', value: '', masked: '', errorCode: 'IDENTIFIER_REQUIRED' };
  }
  if (value.includes('@')) {
    if (!EMAIL_RE.test(value)) {
      return { valid: false, kind: 'email', value, masked: '', errorCode: 'INVALID_EMAIL' };
    }
    const [local, domain] = value.split('@');
    const prefix = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
    return { valid: true, kind: 'email', value, masked: `${prefix}**@${domain}`, errorCode: null };
  }
  if (MOBILE_RE.test(value)) {
    return {
      valid: true,
      kind: 'mobile',
      value,
      masked: `${value.slice(0, 3)}****${value.slice(-4)}`,
      errorCode: null,
    };
  }
  if (/^\d{7,}$/.test(value)) {
    return { valid: false, kind: 'mobile', value, masked: '', errorCode: 'INVALID_MOBILE' };
  }
  if (EMP_ID_RE.test(value)) {
    const masked = value.length <= 3 ? `${value[0]}**` : `${value.slice(0, 2)}**${value.slice(-2)}`;
    return { valid: true, kind: 'empId', value, masked, errorCode: null };
  }
  return { valid: false, kind: 'unknown', value, masked: '', errorCode: 'INVALID_IDENTIFIER' };
}

/**
 * Evaluate password strength against 5 enterprise policy rules.
 * @param {string} password
 */
export function evaluatePasswordStrength(password) {
  const pwd = String(password ?? '');
  const rules = {
    minLen: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    digit: /\d/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd),
  };
  const passedCount = Object.values(rules).filter(Boolean).length;
  if (!pwd.length) {
    return { score: 0, level: 'empty', passedCount: 0, rules };
  }
  let score = 1;
  if (passedCount >= 5 && pwd.length >= 10) score = 4;
  else if (passedCount >= 4 && rules.minLen) score = 3;
  else if (passedCount >= 2 && rules.minLen) score = 2;
  else score = 1;

  const levels = ['empty', 'weak', 'fair', 'strong', 'excellent'];
  return { score, level: levels[score], passedCount, rules };
}

/**
 * Validate password confirmation match.
 * @param {string} password
 * @param {string} confirm
 */
export function validateConfirmPassword(password, confirm) {
  const a = String(password ?? '');
  const b = String(confirm ?? '');
  if (!b) return { valid: false, errorCode: 'CONFIRM_REQUIRED' };
  if (a !== b) return { valid: false, errorCode: 'PASSWORD_MISMATCH' };
  return { valid: true, errorCode: null };
}

/**
 * Normalize an OTP string (e.g., pasted text with spaces/dashes) into digits.
 * @param {string} raw
 * @param {number} [length=6]
 */
export function normalizeOtpInput(raw, length = 6) {
  const code = String(raw ?? '').replace(/\D+/g, '').slice(0, length);
  const digits = Array.from({ length }, (_, idx) => code[idx] || '');
  return { code, digits, complete: code.length === length };
}

function sleep(ms) {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

function makeToken(seed) {
  const ts = Date.now().toString(36).slice(-5);
  const tag = String(seed || 'erp').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toLowerCase() || 'erp';
  return `ses_${tag}_${ts}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Create an in-memory enterprise demo AuthProvider supporting live policy simulation.
 * Registered and password-reset accounts persist in memory for the lifetime of the provider.
 *
 * @param {object} [options]
 * @param {'normal'|'mfa_required'|'wrong_password'|'network_timeout'} [options.policy='normal']
 * @param {number} [options.delayMs=0]
 * @param {string} [options.demoOtp='246810']
 * @param {string} [options.demoRecoveryCode='REC-8842-9910']
 */
export function createDemoAuthProvider(options = {}) {
  let policy = options.policy || 'normal';
  const delayMs = Number.isFinite(options.delayMs) ? options.delayMs : 0;
  const demoOtp = String(options.demoOtp || '246810');
  const demoRecoveryCode = String(options.demoRecoveryCode || 'REC-8842-9910').toUpperCase();

  const accounts = new Map();
  const seedAccount = {
    identifier: '0842@hd-mfg.cn',
    aliases: ['0842@hd-mfg.cn', '13800138000', '0842'],
    password: options.seedPassword || 'Erp@2027',
    orgName: '华东智造供应链有限公司',
    workspace: 'CN-01',
    displayName: '林致远',
  };
  for (const alias of seedAccount.aliases) {
    accounts.set(alias.toLowerCase(), seedAccount);
  }

  const findAccount = (identifier) => accounts.get(String(identifier || '').trim().toLowerCase()) || null;

  const ensureOnline = async () => {
    await sleep(delayMs);
    if (policy === 'network_timeout') {
      return { ok: false, errorCode: 'NETWORK_TIMEOUT' };
    }
    return { ok: true };
  };

  return {
    getPolicy: () => policy,
    setPolicy: (next) => { policy = next; },
    getDemoOtp: () => demoOtp,
    getDemoRecoveryCode: () => demoRecoveryCode,

    async signInPassword({ identifier, password, workspace }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      if (policy === 'wrong_password') {
        return { ok: false, errorCode: 'INVALID_CREDENTIALS' };
      }
      const acct = findAccount(identifier);
      if (!acct || acct.password !== String(password ?? '')) {
        return { ok: false, errorCode: 'INVALID_CREDENTIALS' };
      }
      if (policy === 'mfa_required') {
        return {
          ok: true,
          mfaRequired: true,
          challengeId: `ch_${Math.random().toString(36).slice(2, 8)}`,
          maskedTarget: validateIdentifier(acct.identifier).masked,
          account: acct.identifier,
          workspace: workspace || acct.workspace,
        };
      }
      return {
        ok: true,
        mfaRequired: false,
        session: {
          account: acct.identifier,
          displayName: acct.displayName,
          orgName: acct.orgName,
          workspace: workspace || acct.workspace,
          method: 'password',
          token: makeToken(acct.identifier),
          issuedAt: new Date().toISOString(),
        },
      };
    },

    async sendOtp({ target, purpose }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      if (purpose === 'forgot' && !findAccount(target)) {
        return { ok: false, errorCode: 'ACCOUNT_NOT_FOUND' };
      }
      return {
        ok: true,
        maskedTarget: validateIdentifier(target).masked || target,
        demoCode: demoOtp,
      };
    },

    async verifyOtp({ target, code, purpose, workspace }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      const clean = normalizeOtpInput(code, 6).code;
      if (clean !== demoOtp) {
        return { ok: false, errorCode: 'INVALID_OTP' };
      }
      const acct = findAccount(target);
      if (purpose === 'login') {
        const accountId = acct ? acct.identifier : target;
        return {
          ok: true,
          session: {
            account: accountId,
            displayName: acct ? acct.displayName : '企业成员',
            orgName: acct ? acct.orgName : '华东智造供应链有限公司',
            workspace: workspace || (acct ? acct.workspace : 'CN-01'),
            method: 'otp',
            token: makeToken(accountId),
            issuedAt: new Date().toISOString(),
          },
        };
      }
      return { ok: true, resetTicket: `rst_${Math.random().toString(36).slice(2, 10)}` };
    },

    async verifyMfa({ challenge, code, useRecovery, workspace }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      const valid = useRecovery
        ? String(code || '').trim().toUpperCase() === demoRecoveryCode
        : normalizeOtpInput(code, 6).code === demoOtp;
      if (!valid) {
        return { ok: false, errorCode: useRecovery ? 'INVALID_RECOVERY_CODE' : 'INVALID_OTP' };
      }
      const acct = findAccount(challenge?.account);
      return {
        ok: true,
        session: {
          account: challenge?.account || '0842@hd-mfg.cn',
          displayName: acct ? acct.displayName : '林致远',
          orgName: acct ? acct.orgName : '华东智造供应链有限公司',
          workspace: workspace || challenge?.workspace || 'CN-01',
          method: useRecovery ? 'recovery_code' : 'mfa_totp',
          token: makeToken(challenge?.account),
          issuedAt: new Date().toISOString(),
        },
      };
    },

    async signInPasskey({ workspace }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      return {
        ok: true,
        session: {
          account: seedAccount.identifier,
          displayName: seedAccount.displayName,
          orgName: seedAccount.orgName,
          workspace: workspace || seedAccount.workspace,
          method: 'passkey',
          token: makeToken('pk'),
          issuedAt: new Date().toISOString(),
        },
      };
    },

    async signInQr({ workspace }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      return {
        ok: true,
        session: {
          account: seedAccount.identifier,
          displayName: seedAccount.displayName,
          orgName: seedAccount.orgName,
          workspace: workspace || seedAccount.workspace,
          method: 'qr',
          token: makeToken('qr'),
          issuedAt: new Date().toISOString(),
        },
      };
    },

    async registerAccount({ identifier, password, orgName, bookCode, code }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      if (findAccount(identifier)) {
        return { ok: false, errorCode: 'ACCOUNT_EXISTS' };
      }
      if (normalizeOtpInput(code, 6).code !== demoOtp) {
        return { ok: false, errorCode: 'INVALID_OTP' };
      }
      const cleanId = String(identifier).trim();
      const created = {
        identifier: cleanId,
        aliases: [cleanId],
        password: String(password),
        orgName: String(orgName || '').trim() || '新建企业工作台',
        workspace: String(bookCode || '').trim() || 'CN-01',
        displayName: '工作台管理员',
      };
      accounts.set(cleanId.toLowerCase(), created);
      return {
        ok: true,
        session: {
          account: created.identifier,
          displayName: created.displayName,
          orgName: created.orgName,
          workspace: created.workspace,
          method: 'register',
          token: makeToken(created.identifier),
          issuedAt: new Date().toISOString(),
        },
      };
    },

    async resetPassword({ identifier, newPassword, resetTicket }) {
      const net = await ensureOnline();
      if (!net.ok) return net;
      if (!resetTicket) return { ok: false, errorCode: 'RESET_TICKET_MISSING' };
      const acct = findAccount(identifier);
      if (!acct) return { ok: false, errorCode: 'ACCOUNT_NOT_FOUND' };
      acct.password = String(newPassword);
      return { ok: true, account: acct.identifier };
    },
  };
}

/**
 * Create the headless finite-state authentication flow controller.
 * @param {object} [options]
 */
export function createAuthFlowEngine(options = {}) {
  const provider = options.provider || createDemoAuthProvider();
  const maxAttempts = Number.isInteger(options.maxAttempts) ? options.maxAttempts : 5;
  const lockoutSeconds = Number.isInteger(options.lockoutSeconds) ? options.lockoutSeconds : 30;
  const otpCooldownSeconds = Number.isInteger(options.otpCooldownSeconds) ? options.otpCooldownSeconds : 60;
  const listeners = new Set();
  if (typeof options.onChange === 'function') listeners.add(options.onChange);

  const initialState = () => ({
    view: 'login',
    loginMethod: 'password',
    registerStep: 1,
    forgotStep: 1,
    busy: false,
    errorCode: null,
    infoCode: null,
    attemptsLeft: maxAttempts,
    lockoutRemaining: 0,
    otpCooldown: 0,
    selectedWorkspace: options.defaultWorkspace || 'CN-01',
    pendingIdentifier: '',
    pendingPassword: '',
    pendingMaskedTarget: '',
    resetTicket: null,
    mfaChallenge: null,
    trustDevice: true,
    session: null,
  });

  let state = initialState();

  const emit = () => {
    const snap = { ...state };
    for (const fn of listeners) fn(snap);
  };

  const patch = (next) => {
    state = { ...state, ...next };
    emit();
    return { ...state };
  };

  const recordFailedAttempt = (errorCode) => {
    const left = Math.max(0, state.attemptsLeft - 1);
    if (left === 0) {
      patch({
        busy: false,
        attemptsLeft: 0,
        lockoutRemaining: lockoutSeconds,
        errorCode: 'LOCKED_OUT',
        infoCode: null,
      });
      return { ok: false, errorCode: 'LOCKED_OUT', lockoutRemaining: lockoutSeconds };
    }
    patch({ busy: false, attemptsLeft: left, errorCode, infoCode: null });
    return { ok: false, errorCode, attemptsLeft: left };
  };

  const guardLockout = () => {
    if (state.lockoutRemaining > 0) {
      patch({ errorCode: 'LOCKED_OUT' });
      return { ok: false, errorCode: 'LOCKED_OUT', lockoutRemaining: state.lockoutRemaining };
    }
    return null;
  };

  const ensureStrongPassword = (pwd) => {
    const strength = evaluatePasswordStrength(pwd);
    if (strength.score < 3) {
      return { ok: false, errorCode: 'WEAK_PASSWORD', strength };
    }
    return { ok: true, strength };
  };

  return {
    getState: () => ({ ...state }),
    getProvider: () => provider,

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    setWorkspace(workspace) {
      return patch({ selectedWorkspace: String(workspace || 'CN-01') });
    },

    setView(view) {
      const next = {
        view,
        errorCode: null,
        infoCode: null,
        busy: false,
      };
      if (view === 'register') next.registerStep = 1;
      if (view === 'forgot') {
        next.forgotStep = 1;
        next.resetTicket = null;
      }
      if (view === 'login') {
        next.mfaChallenge = null;
      }
      return patch(next);
    },

    setLoginMethod(loginMethod) {
      return patch({ loginMethod, errorCode: null, infoCode: null });
    },

    tick(seconds = 1) {
      const delta = Math.max(1, Number(seconds) || 1);
      const nextLock = Math.max(0, state.lockoutRemaining - delta);
      const nextOtp = Math.max(0, state.otpCooldown - delta);
      if (nextLock === state.lockoutRemaining && nextOtp === state.otpCooldown) {
        return { ...state };
      }
      const updates = { lockoutRemaining: nextLock, otpCooldown: nextOtp };
      if (state.lockoutRemaining > 0 && nextLock === 0) {
        updates.attemptsLeft = maxAttempts;
        if (state.errorCode === 'LOCKED_OUT') updates.errorCode = null;
      }
      return patch(updates);
    },

    async submitPasswordLogin({ identifier, password, trustDevice = true }) {
      const locked = guardLockout();
      if (locked) return locked;
      const idCheck = validateIdentifier(identifier);
      if (!idCheck.valid) {
        patch({ errorCode: idCheck.errorCode, infoCode: null });
        return { ok: false, errorCode: idCheck.errorCode };
      }
      if (!String(password ?? '')) {
        patch({ errorCode: 'PASSWORD_REQUIRED', infoCode: null });
        return { ok: false, errorCode: 'PASSWORD_REQUIRED' };
      }
      patch({ busy: true, errorCode: null, infoCode: null, trustDevice: Boolean(trustDevice) });
      const res = await provider.signInPassword({
        identifier: idCheck.value,
        password,
        workspace: state.selectedWorkspace,
      });
      if (!res.ok) {
        if (res.errorCode === 'NETWORK_TIMEOUT') {
          patch({ busy: false, errorCode: 'NETWORK_TIMEOUT' });
          return res;
        }
        return recordFailedAttempt(res.errorCode);
      }
      if (res.mfaRequired) {
        patch({
          busy: false,
          view: 'mfa',
          attemptsLeft: maxAttempts,
          mfaChallenge: res,
          pendingMaskedTarget: res.maskedTarget,
          infoCode: 'MFA_SENT',
        });
        return res;
      }
      patch({
        busy: false,
        view: 'success',
        attemptsLeft: maxAttempts,
        lockoutRemaining: 0,
        session: { ...res.session, trustDevice: Boolean(trustDevice) },
        infoCode: 'SIGNED_IN',
      });
      return res;
    },

    async requestOtp({ target, purpose = 'login' }) {
      const idCheck = validateIdentifier(target);
      if (!idCheck.valid) {
        patch({ errorCode: idCheck.errorCode, infoCode: null });
        return { ok: false, errorCode: idCheck.errorCode };
      }
      if (state.otpCooldown > 0) {
        return { ok: false, errorCode: 'OTP_COOLDOWN', otpCooldown: state.otpCooldown };
      }
      patch({ busy: true, errorCode: null, infoCode: null });
      const res = await provider.sendOtp({ target: idCheck.value, purpose });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        otpCooldown: otpCooldownSeconds,
        pendingIdentifier: idCheck.value,
        pendingMaskedTarget: res.maskedTarget || idCheck.masked,
        infoCode: 'OTP_SENT',
      });
      return res;
    },

    async submitOtpLogin({ identifier, code, trustDevice = true }) {
      const locked = guardLockout();
      if (locked) return locked;
      const idCheck = validateIdentifier(identifier);
      if (!idCheck.valid) {
        patch({ errorCode: idCheck.errorCode });
        return { ok: false, errorCode: idCheck.errorCode };
      }
      const otp = normalizeOtpInput(code, 6);
      if (!otp.complete) {
        patch({ errorCode: 'OTP_INCOMPLETE' });
        return { ok: false, errorCode: 'OTP_INCOMPLETE' };
      }
      patch({ busy: true, errorCode: null, trustDevice: Boolean(trustDevice) });
      const res = await provider.verifyOtp({
        target: idCheck.value,
        code: otp.code,
        purpose: 'login',
        workspace: state.selectedWorkspace,
      });
      if (!res.ok) {
        if (res.errorCode === 'NETWORK_TIMEOUT') {
          patch({ busy: false, errorCode: 'NETWORK_TIMEOUT' });
          return res;
        }
        return recordFailedAttempt(res.errorCode);
      }
      patch({
        busy: false,
        view: 'success',
        attemptsLeft: maxAttempts,
        session: { ...res.session, trustDevice: Boolean(trustDevice) },
        infoCode: 'SIGNED_IN',
      });
      return res;
    },

    async submitPasskeyLogin({ trustDevice = true } = {}) {
      patch({ busy: true, errorCode: null, infoCode: null });
      const res = await provider.signInPasskey({ workspace: state.selectedWorkspace });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        view: 'success',
        attemptsLeft: maxAttempts,
        session: { ...res.session, trustDevice: Boolean(trustDevice) },
        infoCode: 'SIGNED_IN',
      });
      return res;
    },

    async submitQrConfirm({ trustDevice = true } = {}) {
      patch({ busy: true, errorCode: null, infoCode: null });
      const res = await provider.signInQr({ workspace: state.selectedWorkspace });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        view: 'success',
        attemptsLeft: maxAttempts,
        session: { ...res.session, trustDevice: Boolean(trustDevice) },
        infoCode: 'SIGNED_IN',
      });
      return res;
    },

    async submitMfa({ code, useRecovery = false, trustDevice = true }) {
      if (!state.mfaChallenge) {
        return { ok: false, errorCode: 'MFA_MISSING' };
      }
      if (!useRecovery && !normalizeOtpInput(code, 6).complete) {
        patch({ errorCode: 'OTP_INCOMPLETE' });
        return { ok: false, errorCode: 'OTP_INCOMPLETE' };
      }
      if (useRecovery && !String(code || '').trim()) {
        patch({ errorCode: 'RECOVERY_REQUIRED' });
        return { ok: false, errorCode: 'RECOVERY_REQUIRED' };
      }
      patch({ busy: true, errorCode: null });
      const res = await provider.verifyMfa({
        challenge: state.mfaChallenge,
        code,
        useRecovery,
        workspace: state.selectedWorkspace,
      });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        view: 'success',
        mfaChallenge: null,
        session: { ...res.session, trustDevice: Boolean(trustDevice) },
        infoCode: 'SIGNED_IN',
      });
      return res;
    },

    advanceRegisterStep1({ identifier, password, confirmPassword, acceptedTerms }) {
      const idCheck = validateIdentifier(identifier);
      if (!idCheck.valid) {
        patch({ errorCode: idCheck.errorCode });
        return { ok: false, errorCode: idCheck.errorCode };
      }
      const pwdCheck = ensureStrongPassword(password);
      if (!pwdCheck.ok) {
        patch({ errorCode: pwdCheck.errorCode });
        return pwdCheck;
      }
      const confirmCheck = validateConfirmPassword(password, confirmPassword);
      if (!confirmCheck.valid) {
        patch({ errorCode: confirmCheck.errorCode });
        return { ok: false, errorCode: confirmCheck.errorCode };
      }
      if (!acceptedTerms) {
        patch({ errorCode: 'TERMS_REQUIRED' });
        return { ok: false, errorCode: 'TERMS_REQUIRED' };
      }
      patch({
        registerStep: 2,
        pendingIdentifier: idCheck.value,
        pendingMaskedTarget: idCheck.masked,
        pendingPassword: String(password),
        errorCode: null,
        infoCode: 'REGISTER_STEP2',
      });
      return { ok: true };
    },

    async completeRegister({ orgName, bookCode, code }) {
      if (!String(orgName || '').trim()) {
        patch({ errorCode: 'ORG_REQUIRED' });
        return { ok: false, errorCode: 'ORG_REQUIRED' };
      }
      const otp = normalizeOtpInput(code, 6);
      if (!otp.complete) {
        patch({ errorCode: 'OTP_INCOMPLETE' });
        return { ok: false, errorCode: 'OTP_INCOMPLETE' };
      }
      patch({ busy: true, errorCode: null });
      const res = await provider.registerAccount({
        identifier: state.pendingIdentifier,
        password: state.pendingPassword,
        orgName: String(orgName).trim(),
        bookCode: String(bookCode || 'CN-01').trim(),
        code: otp.code,
      });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        view: 'success',
        pendingPassword: '',
        session: { ...res.session, trustDevice: true },
        infoCode: 'REGISTERED',
      });
      return res;
    },

    async startForgotStep1({ identifier }) {
      const idCheck = validateIdentifier(identifier);
      if (!idCheck.valid) {
        patch({ errorCode: idCheck.errorCode });
        return { ok: false, errorCode: idCheck.errorCode };
      }
      patch({ busy: true, errorCode: null, infoCode: null });
      const res = await provider.sendOtp({ target: idCheck.value, purpose: 'forgot' });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        forgotStep: 2,
        otpCooldown: otpCooldownSeconds,
        pendingIdentifier: idCheck.value,
        pendingMaskedTarget: res.maskedTarget || idCheck.masked,
        infoCode: 'OTP_SENT',
      });
      return res;
    },

    async verifyForgotOtp({ code }) {
      const otp = normalizeOtpInput(code, 6);
      if (!otp.complete) {
        patch({ errorCode: 'OTP_INCOMPLETE' });
        return { ok: false, errorCode: 'OTP_INCOMPLETE' };
      }
      patch({ busy: true, errorCode: null });
      const res = await provider.verifyOtp({
        target: state.pendingIdentifier,
        code: otp.code,
        purpose: 'forgot',
      });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        forgotStep: 3,
        resetTicket: res.resetTicket,
        infoCode: 'OTP_VERIFIED',
      });
      return res;
    },

    async completePasswordReset({ newPassword, confirmPassword }) {
      const pwdCheck = ensureStrongPassword(newPassword);
      if (!pwdCheck.ok) {
        patch({ errorCode: pwdCheck.errorCode });
        return pwdCheck;
      }
      const confirmCheck = validateConfirmPassword(newPassword, confirmPassword);
      if (!confirmCheck.valid) {
        patch({ errorCode: confirmCheck.errorCode });
        return { ok: false, errorCode: confirmCheck.errorCode };
      }
      patch({ busy: true, errorCode: null });
      const res = await provider.resetPassword({
        identifier: state.pendingIdentifier,
        newPassword,
        resetTicket: state.resetTicket,
      });
      if (!res.ok) {
        patch({ busy: false, errorCode: res.errorCode });
        return res;
      }
      patch({
        busy: false,
        view: 'login',
        loginMethod: 'password',
        forgotStep: 1,
        resetTicket: null,
        attemptsLeft: maxAttempts,
        lockoutRemaining: 0,
        infoCode: 'PASSWORD_RESET_DONE',
      });
      return res;
    },

    reset() {
      state = initialState();
      emit();
      return { ...state };
    },
  };
}
