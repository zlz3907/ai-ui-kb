#!/usr/bin/env node
/**
 * ai-ui-kb Auth Flow Engine, Vue 3 Adapter & ST-19 E2E Regression Suite
 * Zero third-party dependencies (Node 18+ ESM + local Headless Chrome).
 *
 * Run: npm run test:auth-flow
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import {
  validateIdentifier,
  evaluatePasswordStrength,
  validateConfirmPassword,
  normalizeOtpInput,
  createDemoAuthProvider,
  createAuthFlowEngine,
} from '../adapters/headless/auth-flow-engine.js';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

// ---------------------------------------------------------------------------
// 1. Pure validators & masking
// ---------------------------------------------------------------------------
{
  const em = validateIdentifier('0842@hd-mfg.cn');
  assert.equal(em.valid, true);
  assert.equal(em.kind, 'email');
  assert.equal(em.masked, '08**@hd-mfg.cn');

  const mb = validateIdentifier('13800138000');
  assert.equal(mb.valid, true);
  assert.equal(mb.kind, 'mobile');
  assert.equal(mb.masked, '138****8000');

  const emp = validateIdentifier('0842');
  assert.equal(emp.valid, true);
  assert.equal(emp.kind, 'empId');

  assert.equal(validateIdentifier('').valid, false);
  assert.equal(validateIdentifier('bad@').valid, false);

  assert.equal(evaluatePasswordStrength('').level, 'empty');
  assert.equal(evaluatePasswordStrength('1234').level, 'weak');
  assert.equal(evaluatePasswordStrength('Abcd1234!@').level, 'excellent');
  assert.equal(evaluatePasswordStrength('Abcd1234').score, 3);

  assert.equal(validateConfirmPassword('Erp@2027', 'Erp@2027').valid, true);
  assert.equal(validateConfirmPassword('Erp@2027', 'Erp@2026').errorCode, 'PASSWORD_MISMATCH');

  const otp = normalizeOtpInput('24-68 10xx', 6);
  assert.equal(otp.code, '246810');
  assert.equal(otp.complete, true);
  assert.deepEqual(otp.digits, ['2', '4', '6', '8', '1', '0']);
}
console.log('✓ 1. Auth validators, masking, password strength & OTP normalization passed');

// ---------------------------------------------------------------------------
// 2. Login, MFA challenge, brute-force lockout & network timeout recovery
// ---------------------------------------------------------------------------
{
  const provider = createDemoAuthProvider({ policy: 'mfa_required', delayMs: 0 });
  const engine = createAuthFlowEngine({ provider, maxAttempts: 3, lockoutSeconds: 30 });

  const r1 = await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'Erp@2027' });
  assert.equal(r1.mfaRequired, true);
  assert.equal(engine.getState().view, 'mfa');

  const badMfa = await engine.submitMfa({ code: '000000' });
  assert.equal(badMfa.ok, false);

  const okMfa = await engine.submitMfa({ code: 'REC-8842-9910', useRecovery: true });
  assert.equal(okMfa.ok, true);
  assert.equal(engine.getState().view, 'success');
  assert.equal(engine.getState().session.method, 'recovery_code');

  // Brute-force lockout test
  engine.reset();
  provider.setPolicy('wrong_password');
  assert.equal((await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'x' })).attemptsLeft, 2);
  assert.equal((await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'x' })).attemptsLeft, 1);
  const locked = await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'x' });
  assert.equal(locked.errorCode, 'LOCKED_OUT');
  assert.equal(engine.getState().lockoutRemaining, 30);

  engine.tick(30);
  assert.equal(engine.getState().lockoutRemaining, 0);
  assert.equal(engine.getState().attemptsLeft, 3);

  // Network timeout
  provider.setPolicy('network_timeout');
  const netErr = await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'Erp@2027' });
  assert.equal(netErr.errorCode, 'NETWORK_TIMEOUT');
  assert.equal(engine.getState().attemptsLeft, 3);
}
console.log('✓ 2. Login, MFA recovery, brute-force lockout & timeout handling passed');

// ---------------------------------------------------------------------------
// 3. 3-Step Forgot Password -> Login with NEW password
// ---------------------------------------------------------------------------
{
  const provider = createDemoAuthProvider({ policy: 'normal', delayMs: 0 });
  const engine = createAuthFlowEngine({ provider });
  engine.setView('forgot');

  assert.equal((await engine.startForgotStep1({ identifier: 'nobody@hd-mfg.cn' })).errorCode, 'ACCOUNT_NOT_FOUND');
  assert.equal((await engine.startForgotStep1({ identifier: '0842@hd-mfg.cn' })).ok, true);
  assert.equal(engine.getState().forgotStep, 2);

  assert.equal((await engine.verifyForgotOtp({ code: '111111' })).errorCode, 'INVALID_OTP');
  assert.equal((await engine.verifyForgotOtp({ code: '246810' })).ok, true);
  assert.equal(engine.getState().forgotStep, 3);

  assert.equal((await engine.completePasswordReset({ newPassword: 'weak', confirmPassword: 'weak' })).errorCode, 'WEAK_PASSWORD');
  assert.equal((await engine.completePasswordReset({ newPassword: 'New@Erp2028', confirmPassword: 'New@Erp2028' })).ok, true);
  assert.equal(engine.getState().view, 'login');

  assert.equal((await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'Erp@2027' })).ok, false);
  assert.equal((await engine.submitPasswordLogin({ identifier: '0842@hd-mfg.cn', password: 'New@Erp2028' })).ok, true);
}
console.log('✓ 3. 3-step Forgot Password flow & real password mutation passed');

// ---------------------------------------------------------------------------
// 4. 2-Step Register -> Login with newly created account
// ---------------------------------------------------------------------------
{
  const provider = createDemoAuthProvider({ policy: 'normal', delayMs: 0 });
  const engine = createAuthFlowEngine({ provider });
  engine.setView('register');

  assert.equal(engine.advanceRegisterStep1({
    identifier: 'buyer@new-org.cn',
    password: 'Strong@Password9',
    confirmPassword: 'Strong@Password9',
    acceptedTerms: false,
  }).errorCode, 'TERMS_REQUIRED');

  assert.equal(engine.advanceRegisterStep1({
    identifier: 'buyer@new-org.cn',
    password: 'Strong@Password9',
    confirmPassword: 'Strong@Password9',
    acceptedTerms: true,
  }).ok, true);
  assert.equal(engine.getState().registerStep, 2);

  const created = await engine.completeRegister({ orgName: '苏州新材料集团', bookCode: 'CN-09', code: '246810' });
  assert.equal(created.ok, true);
  assert.equal(engine.getState().session.workspace, 'CN-09');

  engine.setView('login');
  const loginNew = await engine.submitPasswordLogin({ identifier: 'buyer@new-org.cn', password: 'Strong@Password9' });
  assert.equal(loginNew.ok, true);
  assert.equal(loginNew.session.orgName, '苏州新材料集团');
}
console.log('✓ 4. 2-step Register provisioning & post-register sign-in passed');

// ---------------------------------------------------------------------------
// 5. Vue 3 adapter structural check
// ---------------------------------------------------------------------------
{
  const useFile = fs.readFileSync(path.join(ROOT, 'adapters/vue3/auth-flow/useAuthFlow.ts'), 'utf8');
  const idxFile = fs.readFileSync(path.join(ROOT, 'adapters/vue3/auth-flow/index.ts'), 'utf8');
  assert.match(useFile, /export function useAuthFlow/);
  assert.match(useFile, /createAuthFlowEngine/);
  assert.match(useFile, /onBeforeUnmount/);
  assert.match(idxFile, /useAuthFlow/);
  assert.match(idxFile, /auth-flow-engine\.js/);
}
console.log('✓ 5. Vue 3 useAuthFlow composable & barrel export check passed');

// ---------------------------------------------------------------------------
// 6. Headless Chrome E2E DOM verification on ST-19
// ---------------------------------------------------------------------------
const chrome = findChrome();
if (!chrome) {
  console.log('⚠ Headless Chrome not found — skipping ST-19 E2E DOM test');
  process.exit(0);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const e2eHarness = `<!DOCTYPE html><html><body>
<iframe id="f" src="/components/h5-states/19-desktop-erp-auth-workspace-login.html" style="width:1120px;height:760px;border:0;"></iframe>
<pre id="e2e-result">PENDING</pre>
<script>
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

document.getElementById('f').addEventListener('load', async () => {
  try {
    const f = document.getElementById('f');
    const w = f.contentWindow;
    const d = f.contentDocument;
    await wait(120);

    // A) Switch policy to mfa_required -> Login -> MFA -> Recovery Code -> Success
    const policy = d.getElementById('policySelect');
    policy.value = 'mfa_required';
    policy.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('formLoginPwd').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(320);
    assert(d.getElementById('viewMfa').classList.contains('is-active'), 'Expected MFA view after password login');
    d.getElementById('toggleRecoveryBtn').click();
    d.getElementById('mfaRecInput').value = 'REC-8842-9910';
    d.getElementById('formMfa').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(280);
    assert(d.getElementById('viewSuccess').classList.contains('is-active'), 'Expected success view after MFA recovery code');

    // B) Sign out -> Forgot Password 3-step flow
    d.getElementById('signOutBtn').click();
    await wait(60);
    policy.value = 'normal';
    policy.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('goForgotBtn').click();
    assert(d.getElementById('viewForgot').classList.contains('is-active'), 'Expected Forgot view');
    d.getElementById('fgStep1').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(300);
    assert(d.getElementById('fgStep2').classList.contains('is-active'), 'Expected Forgot Step 2');
    const fgBoxes = d.querySelectorAll('[data-otp-group="fgOtp"] .otp-box');
    '246810'.split('').forEach((ch, i) => { fgBoxes[i].value = ch; });
    d.getElementById('fgStep2').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(280);
    assert(d.getElementById('fgStep3').classList.contains('is-active'), 'Expected Forgot Step 3');
    d.getElementById('fgNewPwd').value = 'Reset@2028';
    d.getElementById('fgNewPwd').dispatchEvent(new w.Event('input', { bubbles: true }));
    assert(Number(d.getElementById('fgMeter').dataset.score) >= 3, 'Expected strong score on Reset@2028');
    d.getElementById('fgConfirm').value = 'Reset@2028';
    d.getElementById('fgStep3').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(300);
    assert(d.getElementById('viewLogin').classList.contains('is-active'), 'Expected return to Login after password reset');

    // C) Register 2-step flow -> live preview -> Success
    d.getElementById('goRegisterBtn').click();
    d.getElementById('regId').value = 'admin@e2e-erp.cn';
    d.getElementById('regPwd').value = 'Strong@2028!';
    d.getElementById('regPwd').dispatchEvent(new w.Event('input', { bubbles: true }));
    assert(d.getElementById('regMeter').dataset.score === '4', 'Expected score 4 on Strong@2028!');
    d.getElementById('regConfirm').value = 'Strong@2028!';
    d.getElementById('regStep1').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(60);
    assert(d.getElementById('regStep2').classList.contains('is-active'), 'Expected Register Step 2');
    d.getElementById('regOrg').value = '杭州智能装备厂';
    d.getElementById('regOrg').dispatchEvent(new w.Event('input', { bubbles: true }));
    assert(d.getElementById('prevOrgName').textContent === '杭州智能装备厂', 'Expected live org preview update');
    const regBoxes = d.querySelectorAll('[data-otp-group="regOtp"] .otp-box');
    '246810'.split('').forEach((ch, i) => { regBoxes[i].value = ch; });
    d.getElementById('regStep2').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait(300);
    assert(d.getElementById('viewSuccess').classList.contains('is-active'), 'Expected success after registration');

    document.getElementById('e2e-result').textContent = 'PASS';
  } catch (err) {
    document.getElementById('e2e-result').textContent = 'FAIL:' + (err && err.stack ? err.stack : String(err));
  }
});
</script>
</body></html>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/__e2e__') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(e2eHarness);
    return;
  }
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(ROOT, safePath === '/' ? 'index.html' : safePath);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

try {
  const { stdout } = await execFileAsync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--virtual-time-budget=12000',
      '--dump-dom',
      `http://127.0.0.1:${port}/__e2e__`,
    ],
    { timeout: 30000, maxBuffer: 4 * 1024 * 1024 }
  );
  const match = stdout.match(/<pre id="e2e-result">([\s\S]*?)<\/pre>/);
  const result = match ? match[1].trim() : 'NO_RESULT';
  if (result !== 'PASS') {
    throw new Error(`ST-19 Headless Chrome E2E failed: ${result}`);
  }
  console.log('✓ 6. Headless Chrome ST-19 E2E DOM verification passed (Login -> MFA -> Forgot 3-step -> Register 2-step)');
} finally {
  server.close();
}
