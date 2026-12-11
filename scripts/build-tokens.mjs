#!/usr/bin/env node
/**
 * W3C DTCG (2025.10) Validator, WCAG 2.1 AA Contrast Gate & CSS Generator
 * Spec: https://www.designtokens.org/tr/2025.10/format/
 * Schema: https://www.designtokens.org/schemas/2025.10/format.json
 * Zero dependencies (Node 18+ ESM).
 *
 * Usage:
 *   node scripts/build-tokens.mjs          # Validate DTCG + WCAG AA & generate tokens/tokens.css
 *   node scripts/build-tokens.mjs --check  # Validate DTCG + WCAG AA & verify tokens/tokens.css parity
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TOKEN_TYPES = new Set([
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'duration',
  'cubicBezier',
  'number',
  'strokeStyle',
  'border',
  'transition',
  'shadow',
  'gradient',
  'typography',
]);

const COLOR_SPACES = new Set([
  'srgb',
  'srgb-linear',
  'hsl',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'display-p3',
  'a98-rgb',
  'prophoto-rgb',
  'rec2020',
  'xyz-d65',
  'xyz-d50',
]);

const FONT_WEIGHT_KEYWORDS = new Set([
  'thin',
  'hairline',
  'extra-light',
  'ultra-light',
  'light',
  'normal',
  'regular',
  'book',
  'medium',
  'semi-bold',
  'demi-bold',
  'bold',
  'extra-bold',
  'ultra-bold',
  'black',
  'heavy',
  'extra-black',
  'ultra-black',
]);

const ROOT_DOLLAR_KEYS = new Set([
  '$schema',
  '$type',
  '$description',
  '$extensions',
  '$extends',
  '$deprecated',
  '$root',
]);

const GROUP_DOLLAR_KEYS = new Set([
  '$type',
  '$description',
  '$extensions',
  '$extends',
  '$deprecated',
  '$root',
]);

const TOKEN_DOLLAR_KEYS = new Set([
  '$value',
  '$type',
  '$ref',
  '$description',
  '$extensions',
  '$deprecated',
]);

const VALID_NAME_RE = /^[^${}.][^{}.]*$/;
const CURLY_REF_RE = /^\{([^${}.][^{}.]*(\.[^${}.][^{}.]*)*)\}$/;
const HEX6_RE = /^#[0-9a-fA-F]{6}$/;

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function isCurlyRef(v) {
  return typeof v === 'string' && CURLY_REF_RE.test(v);
}

function isJsonPointerRefObj(v) {
  return isPlainObject(v) && typeof v.$ref === 'string' && v.$ref.startsWith('#/') && Object.keys(v).length === 1;
}

function isTokenRef(v) {
  return isCurlyRef(v) || isJsonPointerRefObj(v);
}

function resolveCurlyPath(doc, refStr) {
  const match = CURLY_REF_RE.exec(refStr);
  if (!match) return null;
  const parts = match[1].split('.');
  let cur = doc;
  for (const part of parts) {
    if (!isPlainObject(cur) || !(part in cur)) return null;
    cur = cur[part];
  }
  return cur;
}

function validateColor(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (!isPlainObject(val)) {
    errors.push(`${ptr}: color $value must be an object or token reference`);
    return;
  }
  const allowed = new Set(['colorSpace', 'components', 'alpha', 'hex']);
  for (const k of Object.keys(val)) {
    if (!allowed.has(k)) errors.push(`${ptr}.${k}: unexpected property on color value`);
  }
  if (!COLOR_SPACES.has(val.colorSpace) && !isJsonPointerRefObj(val.colorSpace)) {
    errors.push(`${ptr}.colorSpace: invalid colorSpace "${val.colorSpace}"`);
  }
  if (!Array.isArray(val.components) && !isJsonPointerRefObj(val.components)) {
    errors.push(`${ptr}.components: must be an array`);
  } else if (Array.isArray(val.components)) {
    if (val.components.length !== 3) {
      errors.push(`${ptr}.components: expected 3 components, got ${val.components.length}`);
    }
    for (let i = 0; i < val.components.length; i++) {
      const c = val.components[i];
      if (!isFiniteNum(c) && c !== 'none' && !isJsonPointerRefObj(c)) {
        errors.push(`${ptr}.components[${i}]: must be number, "none", or JSON Pointer ref`);
      }
    }
  }
  if ('alpha' in val && !isJsonPointerRefObj(val.alpha)) {
    if (!isFiniteNum(val.alpha) || val.alpha < 0 || val.alpha > 1) {
      errors.push(`${ptr}.alpha: must be a number in [0, 1]`);
    }
  }
  if ('hex' in val && !isJsonPointerRefObj(val.hex)) {
    if (typeof val.hex !== 'string' || !HEX6_RE.test(val.hex)) {
      errors.push(`${ptr}.hex: must be a 6-digit hex string (#rrggbb)`);
    }
  }
}

function validateDimension(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (!isPlainObject(val)) {
    errors.push(`${ptr}: dimension $value must be { value, unit } or token reference`);
    return;
  }
  const keys = Object.keys(val);
  if (keys.some((k) => k !== 'value' && k !== 'unit')) {
    errors.push(`${ptr}: unexpected property on dimension value`);
  }
  if (!isFiniteNum(val.value) && !isJsonPointerRefObj(val.value)) {
    errors.push(`${ptr}.value: must be a number`);
  }
  if (val.unit !== 'px' && val.unit !== 'rem' && !isJsonPointerRefObj(val.unit)) {
    errors.push(`${ptr}.unit: must be "px" or "rem" (got "${val.unit}")`);
  }
}

function validateDuration(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (!isPlainObject(val)) {
    errors.push(`${ptr}: duration $value must be { value, unit } or token reference`);
    return;
  }
  const keys = Object.keys(val);
  if (keys.some((k) => k !== 'value' && k !== 'unit')) {
    errors.push(`${ptr}: unexpected property on duration value`);
  }
  if (!isFiniteNum(val.value) && !isJsonPointerRefObj(val.value)) {
    errors.push(`${ptr}.value: must be a number`);
  }
  if (val.unit !== 'ms' && val.unit !== 's' && !isJsonPointerRefObj(val.unit)) {
    errors.push(`${ptr}.unit: must be "ms" or "s" (got "${val.unit}")`);
  }
}

function validateFontFamily(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (typeof val === 'string') {
    if (CURLY_REF_RE.test(val)) errors.push(`${ptr}: invalid fontFamily`);
    return;
  }
  if (!Array.isArray(val) || val.length === 0) {
    errors.push(`${ptr}: fontFamily must be a string or non-empty array of strings`);
    return;
  }
  val.forEach((item, i) => {
    if ((typeof item !== 'string' || CURLY_REF_RE.test(item)) && !isJsonPointerRefObj(item)) {
      errors.push(`${ptr}[${i}]: fontFamily array item must be a font name string`);
    }
  });
}

function validateFontWeight(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (isFiniteNum(val)) {
    if (val < 1 || val > 1000) errors.push(`${ptr}: numeric fontWeight must be in [1, 1000]`);
    return;
  }
  if (typeof val === 'string' && FONT_WEIGHT_KEYWORDS.has(val)) return;
  errors.push(`${ptr}: invalid fontWeight "${val}"`);
}

function validateCubicBezier(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (!Array.isArray(val) || val.length !== 4) {
    errors.push(`${ptr}: cubicBezier must be an array of 4 numbers`);
    return;
  }
  for (let i = 0; i < 4; i++) {
    const n = val[i];
    if (!isFiniteNum(n) && !isJsonPointerRefObj(n)) {
      errors.push(`${ptr}[${i}]: cubicBezier coordinate must be a number`);
    } else if ((i === 0 || i === 2) && isFiniteNum(n) && (n < 0 || n > 1)) {
      errors.push(`${ptr}[${i}]: cubicBezier X coordinate must be in [0, 1]`);
    }
  }
}

function validateShadowObj(obj, ptr, errors) {
  if (!isPlainObject(obj)) {
    errors.push(`${ptr}: shadow layer must be an object`);
    return;
  }
  const req = ['color', 'offsetX', 'offsetY', 'blur', 'spread'];
  const allowed = new Set([...req, 'inset']);
  for (const r of req) {
    if (!(r in obj)) errors.push(`${ptr}: shadow object missing required property "${r}"`);
  }
  for (const k of Object.keys(obj)) {
    if (!allowed.has(k)) errors.push(`${ptr}.${k}: unexpected property on shadow object`);
  }
  if ('color' in obj) validateColor(obj.color, `${ptr}.color`, errors);
  for (const dimKey of ['offsetX', 'offsetY', 'blur', 'spread']) {
    if (dimKey in obj) validateDimension(obj[dimKey], `${ptr}.${dimKey}`, errors);
  }
  if ('inset' in obj && typeof obj.inset !== 'boolean' && !isJsonPointerRefObj(obj.inset)) {
    errors.push(`${ptr}.inset: must be boolean`);
  }
}

function validateShadow(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (Array.isArray(val)) {
    if (val.length === 0) {
      errors.push(`${ptr}: shadow array must not be empty`);
      return;
    }
    val.forEach((layer, i) => {
      if (isTokenRef(layer)) return;
      validateShadowObj(layer, `${ptr}[${i}]`, errors);
    });
    return;
  }
  validateShadowObj(val, ptr, errors);
}

function validateTypography(val, ptr, errors) {
  if (isTokenRef(val)) return;
  if (!isPlainObject(val)) {
    errors.push(`${ptr}: typography $value must be an object`);
    return;
  }
  const req = ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'];
  const allowed = new Set(req);
  for (const r of req) {
    if (!(r in val)) errors.push(`${ptr}: typography object missing required property "${r}"`);
  }
  for (const k of Object.keys(val)) {
    if (!allowed.has(k)) errors.push(`${ptr}.${k}: unexpected property on typography object`);
  }
  if ('fontFamily' in val) validateFontFamily(val.fontFamily, `${ptr}.fontFamily`, errors);
  if ('fontSize' in val) validateDimension(val.fontSize, `${ptr}.fontSize`, errors);
  if ('fontWeight' in val) validateFontWeight(val.fontWeight, `${ptr}.fontWeight`, errors);
  if ('letterSpacing' in val) validateDimension(val.letterSpacing, `${ptr}.letterSpacing`, errors);
  if ('lineHeight' in val && !isTokenRef(val.lineHeight) && !isFiniteNum(val.lineHeight)) {
    errors.push(`${ptr}.lineHeight: must be a finite number`);
  }
}

function validateTokenValue(type, val, ptr, errors) {
  switch (type) {
    case 'color':
      validateColor(val, ptr, errors);
      break;
    case 'dimension':
      validateDimension(val, ptr, errors);
      break;
    case 'duration':
      validateDuration(val, ptr, errors);
      break;
    case 'fontFamily':
      validateFontFamily(val, ptr, errors);
      break;
    case 'fontWeight':
      validateFontWeight(val, ptr, errors);
      break;
    case 'cubicBezier':
      validateCubicBezier(val, ptr, errors);
      break;
    case 'number':
      if (!isTokenRef(val) && !isFiniteNum(val)) {
        errors.push(`${ptr}: number $value must be a finite number`);
      }
      break;
    case 'shadow':
      validateShadow(val, ptr, errors);
      break;
    case 'typography':
      validateTypography(val, ptr, errors);
      break;
    default:
      errors.push(`${ptr}: unsupported or missing token $type "${type}"`);
  }
}

function collectCurlyRefs(val, out = []) {
  if (typeof val === 'string') {
    if (CURLY_REF_RE.test(val)) out.push(val);
  } else if (Array.isArray(val)) {
    for (const item of val) collectCurlyRefs(item, out);
  } else if (isPlainObject(val)) {
    for (const v of Object.values(val)) collectCurlyRefs(v, out);
  }
  return out;
}

/**
 * Validates a parsed JSON object against W3C DTCG 2025.10 Format rules.
 * @param {unknown} doc
 * @returns {{ tokenCount: number, errors: string[] }}
 */
export function validateDtcg202510(doc) {
  const errors = [];
  const tokens = new Map();

  if (!isPlainObject(doc)) {
    return { tokenCount: 0, errors: ['Root document must be a JSON object'] };
  }

  function visitNode(node, ptr, inheritedType, isRoot) {
    if (!isPlainObject(node)) {
      errors.push(`${ptr}: group or token must be an object`);
      return;
    }

    const isToken = '$value' in node || '$ref' in node;

    if (isToken) {
      if (isRoot) {
        errors.push(`${ptr}: root document cannot itself be a token`);
        return;
      }
      if ('$value' in node && '$ref' in node) {
        errors.push(`${ptr}: token cannot define both $value and $ref`);
      }
      for (const k of Object.keys(node)) {
        if (!TOKEN_DOLLAR_KEYS.has(k)) {
          errors.push(`${ptr}.${k}: invalid property on token`);
        }
      }
      if ('$type' in node && !TOKEN_TYPES.has(node.$type)) {
        errors.push(`${ptr}.$type: invalid token type "${node.$type}"`);
      }
      if ('$description' in node && typeof node.$description !== 'string') {
        errors.push(`${ptr}.$description: must be a string`);
      }
      if ('$extensions' in node && !isPlainObject(node.$extensions)) {
        errors.push(`${ptr}.$extensions: must be an object`);
      }
      if ('$deprecated' in node && typeof node.$deprecated !== 'boolean' && typeof node.$deprecated !== 'string') {
        errors.push(`${ptr}.$deprecated: must be boolean or string`);
      }

      const effectiveType = node.$type || inheritedType;
      if (!effectiveType) {
        errors.push(`${ptr}: token has no explicit or inherited $type`);
      } else if ('$value' in node) {
        validateTokenValue(effectiveType, node.$value, `${ptr}.$value`, errors);
      }

      tokens.set(ptr, node);
      return;
    }

    const allowedDollar = isRoot ? ROOT_DOLLAR_KEYS : GROUP_DOLLAR_KEYS;
    for (const k of Object.keys(node)) {
      if (k.startsWith('$')) {
        if (!allowedDollar.has(k)) {
          errors.push(`${ptr}.${k}: invalid reserved property on ${isRoot ? 'root' : 'group'}`);
        }
      } else if (!VALID_NAME_RE.test(k)) {
        errors.push(`${ptr}.${k}: invalid group/token name (must not start with $ or contain {, }, .)`);
      }
    }

    if ('$type' in node && !TOKEN_TYPES.has(node.$type)) {
      errors.push(`${ptr}.$type: invalid group $type "${node.$type}"`);
    }
    if ('$description' in node && typeof node.$description !== 'string') {
      errors.push(`${ptr}.$description: must be a string`);
    }
    if ('$extensions' in node && !isPlainObject(node.$extensions)) {
      errors.push(`${ptr}.$extensions: must be an object`);
    }
    if ('$deprecated' in node && typeof node.$deprecated !== 'boolean' && typeof node.$deprecated !== 'string') {
      errors.push(`${ptr}.$deprecated: must be boolean or string`);
    }

    const nextType = node.$type || inheritedType;

    if ('$root' in node) {
      if (!isPlainObject(node.$root) || (!('$value' in node.$root) && !('$ref' in node.$root))) {
        errors.push(`${ptr}.$root: must be a valid token`);
      } else {
        visitNode(node.$root, `${ptr}.$root`, nextType, false);
      }
    }

    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      const childPtr = ptr ? `${ptr}.${k}` : k;
      visitNode(v, childPtr, nextType, false);
    }
  }

  visitNode(doc, '', null, true);

  const visiting = new Set();
  const visited = new Set();

  function checkRefCycle(tokenPath) {
    if (visited.has(tokenPath)) return;
    if (visiting.has(tokenPath)) {
      errors.push(`${tokenPath}: circular token reference detected`);
      return;
    }
    visiting.add(tokenPath);
    const token = tokens.get(tokenPath);
    if (token && '$value' in token) {
      const refs = collectCurlyRefs(token.$value);
      for (const refStr of refs) {
        const targetPath = refStr.slice(1, -1);
        const target = resolveCurlyPath(doc, refStr);
        if (!isPlainObject(target) || (!('$value' in target) && !('$ref' in target))) {
          errors.push(`${tokenPath}: unresolved token reference ${refStr}`);
        } else {
          checkRefCycle(targetPath);
        }
      }
    }
    visiting.delete(tokenPath);
    visited.add(tokenPath);
  }

  for (const tokenPath of tokens.keys()) {
    checkRefCycle(tokenPath);
  }

  return { tokenCount: tokens.size, errors };
}

function getToken(doc, dotPath) {
  const parts = dotPath.split('.');
  let cur = doc;
  for (const p of parts) {
    if (!isPlainObject(cur) || !(p in cur)) {
      throw new Error(`Missing token: ${dotPath}`);
    }
    cur = cur[p];
  }
  if (!isPlainObject(cur) || !('$value' in cur)) {
    throw new Error(`Path is not a token with $value: ${dotPath}`);
  }
  return cur.$value;
}

function resolveValue(doc, val, seen = new Set()) {
  if (isCurlyRef(val)) {
    if (seen.has(val)) throw new Error(`Circular reference: ${val}`);
    const nextSeen = new Set(seen);
    nextSeen.add(val);
    return resolveValue(doc, getToken(doc, val.slice(1, -1)), nextSeen);
  }
  return val;
}

function srgbToLinear(c) {
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function resolveOpaqueRgb(doc, dotPath, baseRgb) {
  const val = resolveValue(doc, getToken(doc, dotPath));
  if (!isPlainObject(val) || !Array.isArray(val.components)) {
    throw new Error(`Cannot resolve color components for ${dotPath}`);
  }
  const alpha = typeof val.alpha === 'number' ? val.alpha : 1;
  if (alpha < 1) {
    if (!baseRgb) throw new Error(`Translucent token ${dotPath} requires an opaque backdrop for contrast calculation`);
    return [0, 1, 2].map((i) => val.components[i] * alpha + baseRgb[i] * (1 - alpha));
  }
  return [...val.components];
}

function wcagContrastRatio(rgb1, rgb2) {
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * Audits all Light and Dark semantic foreground/background pairings against WCAG 2.1 AA (>= 4.5:1).
 * @param {Record<string, any>} doc
 * @returns {{ passed: number, total: number, failures: Array<{ name: string, ratio: number, min: number }>, results: Array<{ name: string, ratio: number, min: number, pass: boolean }> }}
 */
export function auditWcagContrast(doc) {
  const specs = [
    // Light theme text & accent
    { name: 'light.text on light.bg', fg: 'semantic.theme.light.text', bg: 'semantic.theme.light.bg', min: 4.5 },
    { name: 'light.text on light.card', fg: 'semantic.theme.light.text', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.textSecondary on light.bg', fg: 'semantic.theme.light.textSecondary', bg: 'semantic.theme.light.bg', min: 4.5 },
    { name: 'light.textSecondary on light.card', fg: 'semantic.theme.light.textSecondary', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.textMuted on light.bg', fg: 'semantic.theme.light.textMuted', bg: 'semantic.theme.light.bg', min: 4.5 },
    { name: 'light.textMuted on light.card', fg: 'semantic.theme.light.textMuted', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.textMuted on light.cardSubtle', fg: 'semantic.theme.light.textMuted', bg: 'semantic.theme.light.cardSubtle', min: 4.5 },
    { name: 'light.accent on light.card', fg: 'semantic.theme.light.accent', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.accent on light.accentSoft', fg: 'semantic.theme.light.accent', bg: 'semantic.theme.light.accentSoft', backdrop: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.accentOnSolid on light.accentSolid', fg: 'semantic.theme.light.accentOnSolid', bg: 'semantic.theme.light.accentSolid', min: 4.5 },
    // Light theme status colors (card, soft pill, solid button)
    { name: 'light.status.success.fg on light.card', fg: 'semantic.theme.light.status.success.fg', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.status.success.fg on light.status.success.soft', fg: 'semantic.theme.light.status.success.fg', bg: 'semantic.theme.light.status.success.soft', backdrop: 'semantic.theme.light.card', min: 4.5 },
    { name: 'white on light.status.success.solid', fg: 'primitive.color.neutral.0', bg: 'semantic.theme.light.status.success.solid', min: 4.5 },
    { name: 'light.status.warning.fg on light.card', fg: 'semantic.theme.light.status.warning.fg', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.status.warning.fg on light.status.warning.soft (over card)', fg: 'semantic.theme.light.status.warning.fg', bg: 'semantic.theme.light.status.warning.soft', backdrop: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.status.warning.fg on light.status.warning.soft (over bg)', fg: 'semantic.theme.light.status.warning.fg', bg: 'semantic.theme.light.status.warning.soft', backdrop: 'semantic.theme.light.bg', min: 4.5 },
    { name: 'white on light.status.warning.solid', fg: 'primitive.color.neutral.0', bg: 'semantic.theme.light.status.warning.solid', min: 4.5 },
    { name: 'light.status.danger.fg on light.card', fg: 'semantic.theme.light.status.danger.fg', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.status.danger.fg on light.status.danger.soft', fg: 'semantic.theme.light.status.danger.fg', bg: 'semantic.theme.light.status.danger.soft', backdrop: 'semantic.theme.light.card', min: 4.5 },
    { name: 'white on light.status.danger.solid', fg: 'primitive.color.neutral.0', bg: 'semantic.theme.light.status.danger.solid', min: 4.5 },
    { name: 'light.status.info.fg on light.card', fg: 'semantic.theme.light.status.info.fg', bg: 'semantic.theme.light.card', min: 4.5 },
    { name: 'light.status.info.fg on light.status.info.soft', fg: 'semantic.theme.light.status.info.fg', bg: 'semantic.theme.light.status.info.soft', backdrop: 'semantic.theme.light.card', min: 4.5 },
    { name: 'white on light.status.info.solid', fg: 'primitive.color.neutral.0', bg: 'semantic.theme.light.status.info.solid', min: 4.5 },
    // Dark theme text, accent & status colors
    { name: 'dark.text on dark.bg', fg: 'semantic.theme.dark.text', bg: 'semantic.theme.dark.bg', min: 4.5 },
    { name: 'dark.textSecondary on dark.card', fg: 'semantic.theme.dark.textSecondary', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.textMuted on dark.card', fg: 'semantic.theme.dark.textMuted', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.textMuted on dark.cardSubtle', fg: 'semantic.theme.dark.textMuted', bg: 'semantic.theme.dark.cardSubtle', min: 4.5 },
    { name: 'dark.accent on dark.card', fg: 'semantic.theme.dark.accent', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.accent on dark.accentSoft', fg: 'semantic.theme.dark.accent', bg: 'semantic.theme.dark.accentSoft', backdrop: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.success.fg on dark.card', fg: 'semantic.theme.dark.status.success.fg', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.success.fg on dark.status.success.soft', fg: 'semantic.theme.dark.status.success.fg', bg: 'semantic.theme.dark.status.success.soft', backdrop: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.warning.fg on dark.card', fg: 'semantic.theme.dark.status.warning.fg', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.warning.fg on dark.status.warning.soft', fg: 'semantic.theme.dark.status.warning.fg', bg: 'semantic.theme.dark.status.warning.soft', backdrop: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.danger.fg on dark.card', fg: 'semantic.theme.dark.status.danger.fg', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.danger.fg on dark.status.danger.soft', fg: 'semantic.theme.dark.status.danger.fg', bg: 'semantic.theme.dark.status.danger.soft', backdrop: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.info.fg on dark.card', fg: 'semantic.theme.dark.status.info.fg', bg: 'semantic.theme.dark.card', min: 4.5 },
    { name: 'dark.status.info.fg on dark.status.info.soft', fg: 'semantic.theme.dark.status.info.fg', bg: 'semantic.theme.dark.status.info.soft', backdrop: 'semantic.theme.dark.card', min: 4.5 },
  ];

  const results = [];
  const failures = [];

  for (const item of specs) {
    const backdropRgb = item.backdrop ? resolveOpaqueRgb(doc, item.backdrop) : null;
    const bgRgb = resolveOpaqueRgb(doc, item.bg, backdropRgb);
    const fgRgb = resolveOpaqueRgb(doc, item.fg, bgRgb);
    const ratio = Math.round(wcagContrastRatio(fgRgb, bgRgb) * 100) / 100;
    const pass = ratio >= item.min;
    results.push({ name: item.name, ratio, min: item.min, pass });
    if (!pass) failures.push({ name: item.name, ratio, min: item.min });
  }

  return { passed: results.length - failures.length, total: results.length, failures, results };
}

function formatColorCss(doc, val) {
  const resolved = resolveValue(doc, val);
  if (!isPlainObject(resolved) || !Array.isArray(resolved.components)) {
    throw new Error(`Invalid color value: ${JSON.stringify(resolved)}`);
  }
  const alpha = 'alpha' in resolved ? resolved.alpha : 1;
  if (alpha < 1) {
    const [r, g, b] = resolved.components.map((c) => Math.round(c * 255));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (typeof resolved.hex === 'string') {
    return resolved.hex.toLowerCase();
  }
  const [r, g, b] = resolved.components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0'));
  return `#${r}${g}${b}`;
}

function formatDimensionCss(doc, val, zeroBare = false) {
  const resolved = resolveValue(doc, val);
  if (zeroBare && resolved.value === 0) return '0';
  return `${resolved.value}${resolved.unit}`;
}

function formatDurationCss(doc, val) {
  const resolved = resolveValue(doc, val);
  return `${resolved.value}${resolved.unit}`;
}

function formatShadowLayerCss(doc, layer) {
  const resolved = resolveValue(doc, layer);
  const ox = formatDimensionCss(doc, resolved.offsetX, true);
  const oy = formatDimensionCss(doc, resolved.offsetY, true);
  const blur = formatDimensionCss(doc, resolved.blur, true);
  const spreadVal = resolveValue(doc, resolved.spread);
  const spread = spreadVal.value !== 0 ? ` ${formatDimensionCss(doc, spreadVal, true)}` : '';
  const color = formatColorCss(doc, resolved.color);
  const insetPrefix = resolved.inset ? 'inset ' : '';
  return `${insetPrefix}${ox} ${oy} ${blur}${spread} ${color}`;
}

function formatShadowCss(doc, val) {
  const resolved = resolveValue(doc, val);
  const layers = Array.isArray(resolved) ? resolved : [resolved];
  return layers.map((l) => formatShadowLayerCss(doc, l)).join(', ');
}

function formatFontStackCss(doc, val) {
  const resolved = resolveValue(doc, val);
  const genericOrUnquoted = new Set([
    '-apple-system',
    'BlinkMacSystemFont',
    'system-ui',
    'sans-serif',
    'serif',
    'monospace',
    'ui-monospace',
    'Georgia',
    'Menlo',
    'Consolas',
  ]);
  return resolved.map((name) => (genericOrUnquoted.has(name) ? name : `"${name}"`));
}

function formatFontFamilyVar(doc, dotPath, wrapAt) {
  const parts = formatFontStackCss(doc, getToken(doc, dotPath));
  if (wrapAt && parts.length > wrapAt) {
    const line1 = parts.slice(0, wrapAt).join(', ') + ',';
    const line2 = '    ' + parts.slice(wrapAt).join(', ');
    return `${line1}\n${line2}`;
  }
  return parts.join(', ');
}

/**
 * Generates tokens/tokens.css deterministically from a validated DTCG 2025.10 v3.0 token object.
 * Exposes all Tier-1 Primitive, Tier-2 Adaptive Semantic, Tier-3 Component, and Skin tokens
 * while preserving 100% of legacy --kb-* variable names and utility classes.
 * @param {Record<string, any>} doc
 * @returns {string}
 */
export function generateTokensCss(doc) {
  const ext = doc.$extensions?.['org.ai-ui-kb'] || {};
  const version = ext.version || '3.0.0';

  const c = (p) => formatColorCss(doc, getToken(doc, p));
  const d = (p) => formatDimensionCss(doc, getToken(doc, p));
  const dur = (p) => formatDurationCss(doc, getToken(doc, p));
  const num = (p) => resolveValue(doc, getToken(doc, p));
  const bez = (p) => `cubic-bezier(${resolveValue(doc, getToken(doc, p)).join(', ')})`;
  const sh = (p) => formatShadowCss(doc, getToken(doc, p));

  const typoRoleLines = (role, cssSlug) => {
    const t = getToken(doc, `semantic.typography.${role}`);
    const size = formatDimensionCss(doc, t.fontSize);
    const weight = resolveValue(doc, t.fontWeight);
    const leading = resolveValue(doc, t.lineHeight);
    const tracking = formatDimensionCss(doc, t.letterSpacing);
    return [
      `  --kb-text-${cssSlug}: ${size};`,
      `  --kb-text-${cssSlug}-weight: ${weight};`,
      `  --kb-text-${cssSlug}-leading: ${leading};`,
      `  --kb-text-${cssSlug}-tracking: ${tracking};`,
    ].join('\n');
  };

  const saturatePct = Math.round(num('primitive.blur.saturate') * 100);

  return `/**
 * ai-ui-kb Design Tokens v${version} (W3C DTCG 2025.10 · WCAG 2.1 AA)
 * Spec: https://www.designtokens.org/tr/2025.10/format/
 * Source of truth: tokens/design-tokens.json (generated via npm run tokens)
 * Repository: https://github.com/zlz3907/ai-ui-kb
 * License: MIT
 */

:root {
  /* ==========================================================================
     1. Tier 1 · Primitive Neutral Scale (Pure Tailwind Slate 0–950)
     ========================================================================== */
  --kb-neutral-0: ${c('primitive.color.neutral.0')};
  --kb-neutral-50: ${c('primitive.color.neutral.50')};
  --kb-neutral-100: ${c('primitive.color.neutral.100')};
  --kb-neutral-200: ${c('primitive.color.neutral.200')};
  --kb-neutral-300: ${c('primitive.color.neutral.300')};
  --kb-neutral-400: ${c('primitive.color.neutral.400')};
  --kb-neutral-500: ${c('primitive.color.neutral.500')};
  --kb-neutral-600: ${c('primitive.color.neutral.600')};
  --kb-neutral-700: ${c('primitive.color.neutral.700')};
  --kb-neutral-800: ${c('primitive.color.neutral.800')};
  --kb-neutral-900: ${c('primitive.color.neutral.900')};
  --kb-neutral-950: ${c('primitive.color.neutral.950')};

  /* ==========================================================================
     2. Tier 1 · Primitive Spacing (4px Grid), Breakpoints & Radius
     ========================================================================== */
  --kb-space-0: ${d('primitive.spacing.0')};
  --kb-space-1: ${d('primitive.spacing.1')};
  --kb-space-2: ${d('primitive.spacing.2')};
  --kb-space-3: ${d('primitive.spacing.3')};
  --kb-space-4: ${d('primitive.spacing.4')};
  --kb-space-5: ${d('primitive.spacing.5')};
  --kb-space-6: ${d('primitive.spacing.6')};
  --kb-space-8: ${d('primitive.spacing.8')};
  --kb-space-10: ${d('primitive.spacing.10')};
  --kb-space-12: ${d('primitive.spacing.12')};
  --kb-space-16: ${d('primitive.spacing.16')};
  --kb-touch-min: ${d('primitive.spacing.touchMin')};

  --kb-bp-xs: ${d('primitive.breakpoint.xs')};
  --kb-bp-sm: ${d('primitive.breakpoint.sm')};
  --kb-bp-md: ${d('primitive.breakpoint.md')};
  --kb-bp-lg: ${d('primitive.breakpoint.lg')};
  --kb-bp-xl: ${d('primitive.breakpoint.xl')};

  --kb-radius-none: ${d('primitive.radius.none')};
  --kb-radius-xs: ${d('primitive.radius.xs')};
  --kb-radius-sm: ${d('primitive.radius.sm')};
  --kb-radius-md: ${d('primitive.radius.md')};
  --kb-radius-lg: ${d('primitive.radius.lg')};
  --kb-radius-xl: ${d('primitive.radius.xl')};
  --kb-radius-pill: ${d('primitive.radius.pill')};

  /* ==========================================================================
     3. Tier 1 · Backdrop Blur, Opacity, Z-Index & Motion Physics
     ========================================================================== */
  --kb-blur-sm: ${d('primitive.blur.sm')};
  --kb-blur-md: ${d('primitive.blur.md')};
  --kb-blur-lg: ${d('primitive.blur.lg')};
  --kb-glass-filter: blur(var(--kb-blur-md)) saturate(${saturatePct}%);

  --kb-opacity-disabled: ${num('primitive.opacity.disabled')};
  --kb-opacity-muted: ${num('primitive.opacity.muted')};
  --kb-opacity-subtle: ${num('primitive.opacity.subtle')};

  --kb-z-base: ${num('primitive.zIndex.base')};
  --kb-z-dropdown: ${num('primitive.zIndex.dropdown')};
  --kb-z-sticky: ${num('primitive.zIndex.sticky')};
  --kb-z-overlay: ${num('primitive.zIndex.overlay')};
  --kb-z-modal: ${num('primitive.zIndex.modal')};
  --kb-z-popover: ${num('primitive.zIndex.popover')};
  --kb-z-toast: ${num('primitive.zIndex.toast')};

  --kb-duration-instant: ${dur('primitive.motion.duration.instant')};
  --kb-duration-fast: ${dur('primitive.motion.duration.fast')};
  --kb-duration-base: ${dur('primitive.motion.duration.base')};
  --kb-duration-slow: ${dur('primitive.motion.duration.slow')};
  --kb-duration-ambient: ${dur('primitive.motion.duration.ambient')};

  --kb-ease-out-expo: ${bez('primitive.motion.easing.outExpo')};
  --kb-ease-spring-snappy: ${bez('primitive.motion.easing.springSnappy')};
  --kb-ease-spring-bouncy: ${bez('primitive.motion.easing.springBouncy')};
  --kb-ease-tactile: ${bez('primitive.motion.easing.tactile')};

  --kb-press-scale: ${num('primitive.motion.interaction.pressScale')};
  --kb-press-scale-btn: ${num('primitive.motion.interaction.pressScaleButton')};
  --kb-tilt-max: ${num('primitive.motion.interaction.tiltMaxDeg')}deg;
  --kb-scroll-cancel: ${d('primitive.motion.interaction.scrollCancel')};

  /* ==========================================================================
     4. Tier 1 & 2 · Typography Stacks, Standard Weights & Scale (rem)
     ========================================================================== */
  --kb-font-sans: ${formatFontFamilyVar(doc, 'primitive.fontFamily.sans', 4)};
  --kb-font-serif: ${formatFontFamilyVar(doc, 'primitive.fontFamily.serif', 4)};
  --kb-font-mono: ${formatFontFamilyVar(doc, 'primitive.fontFamily.mono')};

  --kb-weight-regular: ${num('primitive.fontWeight.regular')};
  --kb-weight-medium: ${num('primitive.fontWeight.medium')};
  --kb-weight-semibold: ${num('primitive.fontWeight.semibold')};
  --kb-weight-bold: ${num('primitive.fontWeight.bold')};
  --kb-weight-extrabold: ${num('primitive.fontWeight.extrabold')};

  --kb-leading-tight: ${num('primitive.leading.tight')};
  --kb-leading-snug: ${num('primitive.leading.snug')};
  --kb-leading-normal: ${num('primitive.leading.normal')};

${typoRoleLines('display', 'display')}
${typoRoleLines('metric', 'metric')}
${typoRoleLines('h1', 'h1')}
${typoRoleLines('h2', 'h2')}
${typoRoleLines('h3', 'h3')}
${typoRoleLines('body', 'body')}
${typoRoleLines('bodySm', 'body-sm')}
${typoRoleLines('caption', 'caption')}
${typoRoleLines('micro', 'micro')}

  /* ==========================================================================
     5. Tier 2 · Adaptive Semantic Tokens (Default: Light · WCAG 2.1 AA)
     ========================================================================== */
  --kb-bg: ${c('semantic.theme.light.bg')};
  --kb-card: ${c('semantic.theme.light.card')};
  --kb-card-subtle: ${c('semantic.theme.light.cardSubtle')};
  --kb-text: ${c('semantic.theme.light.text')};
  --kb-text-secondary: ${c('semantic.theme.light.textSecondary')};
  --kb-text-muted: ${c('semantic.theme.light.textMuted')};
  --kb-border: ${c('semantic.theme.light.border')};
  --kb-border-strong: ${c('semantic.theme.light.borderStrong')};

  --kb-accent: ${c('semantic.theme.light.accent')};
  --kb-accent-solid: ${c('semantic.theme.light.accentSolid')};
  --kb-accent-on-solid: ${c('semantic.theme.light.accentOnSolid')};
  --kb-accent-soft: ${c('semantic.theme.light.accentSoft')};

  --kb-status-success-fg: ${c('semantic.theme.light.status.success.fg')};
  --kb-status-success-solid: ${c('semantic.theme.light.status.success.solid')};
  --kb-status-success-soft: ${c('semantic.theme.light.status.success.soft')};
  --kb-status-success-border: ${c('semantic.theme.light.status.success.border')};

  --kb-status-warning-fg: ${c('semantic.theme.light.status.warning.fg')};
  --kb-status-warning-solid: ${c('semantic.theme.light.status.warning.solid')};
  --kb-status-warning-soft: ${c('semantic.theme.light.status.warning.soft')};
  --kb-status-warning-border: ${c('semantic.theme.light.status.warning.border')};

  --kb-status-danger-fg: ${c('semantic.theme.light.status.danger.fg')};
  --kb-status-danger-solid: ${c('semantic.theme.light.status.danger.solid')};
  --kb-status-danger-soft: ${c('semantic.theme.light.status.danger.soft')};
  --kb-status-danger-border: ${c('semantic.theme.light.status.danger.border')};

  --kb-status-info-fg: ${c('semantic.theme.light.status.info.fg')};
  --kb-status-info-solid: ${c('semantic.theme.light.status.info.solid')};
  --kb-status-info-soft: ${c('semantic.theme.light.status.info.soft')};
  --kb-status-info-border: ${c('semantic.theme.light.status.info.border')};

  --kb-shadow-sm: ${sh('semantic.theme.light.shadowSm')};
  --kb-shadow-md: ${sh('semantic.theme.light.shadowMd')};
  --kb-shadow-lg: ${sh('semantic.theme.light.shadowLg')};
  --kb-focus-ring: ${sh('semantic.theme.light.focusRing')};

  /* Categorical BI / Chart Palette (Harmonious & Colorblind-Considerate) */
  --kb-chart-1: ${c('semantic.chart.series1')};
  --kb-chart-2: ${c('semantic.chart.series2')};
  --kb-chart-3: ${c('semantic.chart.series3')};
  --kb-chart-4: ${c('semantic.chart.series4')};
  --kb-chart-5: ${c('semantic.chart.series5')};
  --kb-chart-6: ${c('semantic.chart.series6')};

  /* ==========================================================================
     6. Tier 3 · Component Contract Tokens
     ========================================================================== */
  --kb-btn-radius: ${d('component.button.radius')};
  --kb-btn-height-min: ${d('component.button.heightMin')};
  --kb-btn-primary-bg: var(--kb-accent-solid);
  --kb-btn-primary-fg: var(--kb-accent-on-solid);

  --kb-input-radius: ${d('component.input.radius')};
  --kb-input-bg: var(--kb-card);
  --kb-input-border: var(--kb-border-strong);

  --kb-card-radius: ${d('component.card.radius')};
  --kb-card-padding: ${d('component.card.padding')};

  --kb-table-header-bg: var(--kb-card-subtle);
  --kb-table-cell-padding: ${d('component.table.cellPadding')};

  --kb-badge-radius: ${d('component.badge.radius')};

  /* ==========================================================================
     7. Isolated Aesthetic Skins & Backwards-Compatible Legacy Aliases
     ========================================================================== */
  --kb-surface-canvas-light: ${c('primitive.color.neutral.50')};
  --kb-surface-canvas-warm: ${c('skin.editorial.canvas')};
  --kb-surface-canvas-ceramic: ${c('skin.ceramic.canvas')};
  --kb-surface-card-light: ${c('primitive.color.neutral.0')};
  --kb-surface-card-subtle: ${c('primitive.color.neutral.100')};
  --kb-surface-canvas-dark: ${c('primitive.color.neutral.darkCanvas')};
  --kb-surface-card-dark: ${c('primitive.color.neutral.darkSurface')};
  --kb-surface-card-dark-subtle: ${c('primitive.color.neutral.darkElevated')};
  --kb-surface-obsidian: ${c('skin.obsidian.surface')};

  --kb-ink-primary: ${c('primitive.color.neutral.900')};
  --kb-ink-secondary: ${c('primitive.color.neutral.700')};
  --kb-ink-muted: ${c('primitive.color.neutral.600')};
  --kb-ink-inverse-primary: ${c('primitive.color.neutral.50')};
  --kb-ink-inverse-secondary: rgba(249, 250, 251, 0.74);
  --kb-ink-inverse-muted: rgba(249, 250, 251, 0.52);
  --kb-ink-brutal: ${c('skin.brutalist.ink')};

  --kb-accent-indigo: ${c('primitive.color.indigo.600')};
  --kb-accent-aurora-cyan: ${c('primitive.color.sky.400')};
  --kb-accent-aurora-violet: ${c('primitive.color.violet.500')};
  --kb-accent-gold: ${c('skin.obsidian.gold')};
  --kb-accent-gold-light: ${c('skin.obsidian.goldLight')};
  --kb-accent-gold-deep: ${c('skin.obsidian.goldDeep')};
  --kb-accent-vermilion: ${c('skin.editorial.accent')};
  --kb-accent-acid-lime: ${c('skin.brutalist.acidLime')};
  --kb-accent-hot-coral: ${c('skin.brutalist.hotCoral')};
  --kb-accent-terracotta: ${c('skin.ceramic.accent')};

  /* Legacy 500-step semantic indicators (preserved for existing dark/chart demos) */
  --kb-semantic-success: ${c('primitive.color.emerald.500')};
  --kb-semantic-success-soft: ${c('primitive.color.alpha.emerald12')};
  --kb-semantic-warning: ${c('primitive.color.amber.500')};
  --kb-semantic-warning-soft: ${c('primitive.color.alpha.amber12')};
  --kb-semantic-danger: ${c('primitive.color.red.500')};
  --kb-semantic-danger-soft: ${c('primitive.color.alpha.red12')};
  --kb-semantic-info: ${c('primitive.color.blue.500')};
  --kb-semantic-info-soft: ${c('primitive.color.alpha.blue12')};

  --kb-glass-surface: ${c('skin.glass.surface')};
  --kb-glass-surface-strong: ${c('skin.glass.surfaceStrong')};
  --kb-glass-surface-dark: ${c('skin.glass.surfaceDark')};
  --kb-glass-border: ${c('skin.glass.border')};
  --kb-glass-highlight: ${c('skin.glass.highlight')};
  --kb-glass-fallback-bg: ${c('skin.glass.fallbackBg')};

  --kb-border-subtle: ${c('primitive.color.alpha.slate08')};
  --kb-border-dark-subtle: ${c('primitive.color.alpha.white10')};
  --kb-border-gold-subtle: ${c('skin.obsidian.borderGold')};

  --kb-shadow-glass: ${sh('skin.glass.shadow')};
  --kb-shadow-ceramic-outset:
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.ceramic.shadowOutset')[0])},
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.ceramic.shadowOutset')[1])},
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.ceramic.shadowOutset')[2])};
  --kb-shadow-ceramic-inset:
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.ceramic.shadowInset')[0])},
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.ceramic.shadowInset')[1])};
  --kb-shadow-obsidian-gold:
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.obsidian.shadowGold')[0])},
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.obsidian.shadowGold')[1])},
    ${formatShadowLayerCss(doc, getToken(doc, 'skin.obsidian.shadowGold')[2])};
  --kb-shadow-brutal-sm: ${sh('skin.brutalist.shadowSm')};
  --kb-shadow-brutal-md: ${sh('skin.brutalist.shadowMd')};
}

/* Dark theme full semantic override via data-theme="dark" */
[data-theme="dark"] {
  --kb-bg: ${c('semantic.theme.dark.bg')};
  --kb-card: ${c('semantic.theme.dark.card')};
  --kb-card-subtle: ${c('semantic.theme.dark.cardSubtle')};
  --kb-text: ${c('semantic.theme.dark.text')};
  --kb-text-secondary: ${c('semantic.theme.dark.textSecondary')};
  --kb-text-muted: ${c('semantic.theme.dark.textMuted')};
  --kb-border: ${c('semantic.theme.dark.border')};
  --kb-border-strong: ${c('semantic.theme.dark.borderStrong')};

  --kb-accent: ${c('semantic.theme.dark.accent')};
  --kb-accent-solid: ${c('semantic.theme.dark.accentSolid')};
  --kb-accent-on-solid: ${c('semantic.theme.dark.accentOnSolid')};
  --kb-accent-soft: ${c('semantic.theme.dark.accentSoft')};

  --kb-status-success-fg: ${c('semantic.theme.dark.status.success.fg')};
  --kb-status-success-solid: ${c('semantic.theme.dark.status.success.solid')};
  --kb-status-success-soft: ${c('semantic.theme.dark.status.success.soft')};
  --kb-status-success-border: ${c('semantic.theme.dark.status.success.border')};

  --kb-status-warning-fg: ${c('semantic.theme.dark.status.warning.fg')};
  --kb-status-warning-solid: ${c('semantic.theme.dark.status.warning.solid')};
  --kb-status-warning-soft: ${c('semantic.theme.dark.status.warning.soft')};
  --kb-status-warning-border: ${c('semantic.theme.dark.status.warning.border')};

  --kb-status-danger-fg: ${c('semantic.theme.dark.status.danger.fg')};
  --kb-status-danger-solid: ${c('semantic.theme.dark.status.danger.solid')};
  --kb-status-danger-soft: ${c('semantic.theme.dark.status.danger.soft')};
  --kb-status-danger-border: ${c('semantic.theme.dark.status.danger.border')};

  --kb-status-info-fg: ${c('semantic.theme.dark.status.info.fg')};
  --kb-status-info-solid: ${c('semantic.theme.dark.status.info.solid')};
  --kb-status-info-soft: ${c('semantic.theme.dark.status.info.soft')};
  --kb-status-info-border: ${c('semantic.theme.dark.status.info.border')};

  --kb-shadow-sm: ${sh('semantic.theme.dark.shadowSm')};
  --kb-shadow-md: ${sh('semantic.theme.dark.shadowMd')};
  --kb-shadow-lg: ${sh('semantic.theme.dark.shadowLg')};
  --kb-focus-ring: ${sh('semantic.theme.dark.focusRing')};
}

/* ==========================================================================
   Utility Primitives (Optional opt-in classes)
   ========================================================================== */
.kb-tactile {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  user-select: none;
  transition:
    transform var(--kb-duration-fast) var(--kb-ease-spring-snappy),
    box-shadow var(--kb-duration-fast) var(--kb-ease-tactile);
}

.kb-tactile:active,
.kb-tactile.is-pressed {
  transform: scale(var(--kb-press-scale));
}

.kb-glass {
  background: var(--kb-glass-fallback-bg);
  border: 1px solid var(--kb-glass-border);
  box-shadow: var(--kb-shadow-glass);
  isolation: isolate;
}

@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .kb-glass {
    background: var(--kb-glass-surface);
    -webkit-backdrop-filter: var(--kb-glass-filter);
    backdrop-filter: var(--kb-glass-filter);
  }
}

.kb-tabular {
  font-variant-numeric: tabular-nums;
}

/* Text overflow & Flex/Grid wrap-alignment guardrails */
.kb-truncate {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kb-clamp-2 {
  min-width: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.kb-safe-wrap {
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.kb-nowrap {
  white-space: nowrap;
  flex-shrink: 0;
}

/* Reset browser default vertical centering & font quirks when using <button> as a card/cell */
.kb-card-btn {
  appearance: none;
  font: inherit;
  color: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  min-width: 0;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

/* Reset native <select> macOS/WebKit top-pinned text & cramped right-edge chevron */
.kb-select {
  -webkit-appearance: none;
  appearance: none;
  font: inherit;
  line-height: 1.2;
  color: var(--kb-text);
  background-color: var(--kb-card);
  border: 1px solid var(--kb-border);
  border-radius: var(--kb-radius-sm);
  padding: 0 30px 0 10px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 12px 12px;
  cursor: pointer;
}

[data-theme="dark"] .kb-select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none' stroke='%2394a3b8' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E");
}

/* Respect user motion preferences globally */
@media (prefers-reduced-motion: reduce) {
  :root {
    --kb-duration-instant: 1ms;
    --kb-duration-fast: 1ms;
    --kb-duration-base: 1ms;
    --kb-duration-slow: 1ms;
    --kb-duration-ambient: 1ms;
  }

  .kb-tactile,
  .kb-tactile:active,
  .kb-tactile.is-pressed {
    transform: none !important;
    transition: none !important;
  }
}
`;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const jsonPath = path.join(ROOT, 'tokens/design-tokens.json');
  const cssPath = path.join(ROOT, 'tokens/tokens.css');

  const doc = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const { tokenCount, errors } = validateDtcg202510(doc);

  if (errors.length > 0) {
    console.error(`W3C DTCG 2025.10 validation failed (${errors.length} error(s)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const wcag = auditWcagContrast(doc);
  if (wcag.failures.length > 0) {
    console.error(`WCAG 2.1 AA contrast gate failed (${wcag.failures.length}/${wcag.total} failures):`);
    for (const f of wcag.failures) {
      console.error(`  - ${f.name}: ${f.ratio}:1 (expected >= ${f.min}:1)`);
    }
    process.exit(1);
  }

  const generatedCss = generateTokensCss(doc);

  if (checkOnly) {
    const currentCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
    if (currentCss !== generatedCss) {
      console.error('tokens/tokens.css is out of sync with tokens/design-tokens.json. Run `npm run tokens`.');
      process.exit(1);
    }
    console.log(`✓ W3C DTCG 2025.10 valid (${tokenCount} tokens), WCAG AA (${wcag.passed}/${wcag.total}) & tokens/tokens.css parity OK`);
    return;
  }

  fs.writeFileSync(cssPath, generatedCss, 'utf8');
  console.log(`✓ Validated ${tokenCount} W3C DTCG 2025.10 tokens, passed WCAG AA (${wcag.passed}/${wcag.total}) & generated tokens/tokens.css`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
