#!/usr/bin/env node
/**
 * W3C DTCG (2025.10) Validator, WCAG 2.1 AA Contrast Gate & CSS Generator
 * Spec: https://www.designtokens.org/tr/2025.10/format/
 * Schema: https://www.designtokens.org/schemas/2025.10/format.json
 * Zero dependencies (Node 18+ ESM).
 *
 * Usage:
 *   node scripts/build-tokens.mjs          # Validate DTCG + Resolver + WCAG AA & generate tokens/tokens.css
 *   node scripts/build-tokens.mjs --check  # Validate & verify tokens/tokens.css parity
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
 * @param {{ checkRefs?: boolean }} [options] set checkRefs=false to validate a partial set file whose aliases resolve via the Resolver
 * @returns {{ tokenCount: number, errors: string[] }}
 */
export function validateDtcg202510(doc, options = {}) {
  const checkRefs = options.checkRefs !== false;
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

  if (checkRefs) {
    for (const tokenPath of tokens.keys()) {
      checkRefCycle(tokenPath);
    }
  }

  return { tokenCount: tokens.size, errors };
}

function getNode(doc, dotPath) {
  let cur = doc;
  for (const p of dotPath.split('.')) {
    if (!isPlainObject(cur) || !(p in cur)) return null;
    cur = cur[p];
  }
  return cur;
}

function getToken(doc, dotPath) {
  const node = getNode(doc, dotPath);
  if (!isPlainObject(node) || !('$value' in node)) {
    throw new Error(`Missing token with $value: ${dotPath}`);
  }
  return node.$value;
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

function isTokenNode(v) {
  return isPlainObject(v) && ('$value' in v || '$ref' in v);
}

/**
 * Deep-merges DTCG token documents in order (later documents override earlier ones).
 * Tokens are replaced atomically; groups are merged. Root-level `$` metadata keeps the first definition.
 * @param {...Record<string, any>} docs
 * @returns {Record<string, any>}
 */
export function mergeTokenDocs(...docs) {
  const mergeInto = (target, src, isRoot) => {
    for (const [k, v] of Object.entries(src)) {
      if (isRoot && k.startsWith('$') && k in target) continue;
      if (isPlainObject(v) && !isTokenNode(v) && isPlainObject(target[k]) && !isTokenNode(target[k])) {
        mergeInto(target[k], v, false);
      } else {
        target[k] = structuredClone(v);
      }
    }
    return target;
  };
  return docs.reduce((acc, d) => mergeInto(acc, d, true), {});
}

/**
 * Validates a DTCG 2025.10 Resolver document (sets, modifiers, resolutionOrder and referenced files).
 * @param {Record<string, any>} resolver
 * @param {string} baseDir directory that relative `$ref` file paths resolve against
 * @returns {string[]} errors
 */
export function validateResolver(resolver, baseDir) {
  const errors = [];
  if (!isPlainObject(resolver)) return ['Resolver document must be a JSON object'];
  const allowed = new Set(['$schema', 'name', 'version', 'description', 'sets', 'modifiers', 'resolutionOrder', '$defs']);
  for (const k of Object.keys(resolver)) if (!allowed.has(k)) errors.push(`resolver.${k}: unexpected property`);
  if (resolver.version !== '2025.10') errors.push('resolver.version: must be "2025.10"');

  const checkSources = (sources, ptr, forbidModifierRefs) => {
    if (!Array.isArray(sources)) {
      errors.push(`${ptr}: must be an array of token sources`);
      return;
    }
    sources.forEach((s, i) => {
      if (!isPlainObject(s)) {
        errors.push(`${ptr}[${i}]: source must be an object`);
        return;
      }
      if ('$ref' in s) {
        const ref = String(s.$ref);
        if (ref.startsWith('#/resolutionOrder/')) errors.push(`${ptr}[${i}]: must not reference resolutionOrder`);
        if (forbidModifierRefs && ref.startsWith('#/modifiers/')) errors.push(`${ptr}[${i}]: must not reference modifiers`);
        if (!ref.startsWith('#') && !fs.existsSync(path.join(baseDir, ref))) {
          errors.push(`${ptr}[${i}]: referenced file not found (${ref})`);
        }
      }
    });
  };

  const sets = resolver.sets || {};
  for (const [name, set] of Object.entries(sets)) {
    if (!isPlainObject(set) || !('sources' in set)) errors.push(`resolver.sets.${name}: must declare sources`);
    else checkSources(set.sources, `resolver.sets.${name}.sources`, true);
  }
  const modifiers = resolver.modifiers || {};
  for (const [name, mod] of Object.entries(modifiers)) {
    const ctx = mod && mod.contexts;
    if (!isPlainObject(ctx) || Object.keys(ctx).length < 2) {
      errors.push(`resolver.modifiers.${name}.contexts: must define at least 2 contexts`);
      continue;
    }
    for (const [cName, srcs] of Object.entries(ctx)) checkSources(srcs, `resolver.modifiers.${name}.contexts.${cName}`, true);
    if ('default' in mod && !(mod.default in ctx)) errors.push(`resolver.modifiers.${name}.default: must match a context key`);
  }
  if (!Array.isArray(resolver.resolutionOrder) || resolver.resolutionOrder.length === 0) {
    errors.push('resolver.resolutionOrder: must be a non-empty array');
  } else {
    resolver.resolutionOrder.forEach((item, i) => {
      const ref = isPlainObject(item) ? item.$ref : null;
      if (!ref) {
        if (!(isPlainObject(item) && (item.type === 'set' || item.type === 'modifier') && item.name)) {
          errors.push(`resolver.resolutionOrder[${i}]: must be a $ref or a named inline set/modifier`);
        }
        return;
      }
      const m = /^#\/(sets|modifiers)\/(.+)$/.exec(ref);
      if (!m) errors.push(`resolver.resolutionOrder[${i}]: $ref must point to #/sets/* or #/modifiers/*`);
      else if (!(m[2] in (m[1] === 'sets' ? sets : modifiers))) errors.push(`resolver.resolutionOrder[${i}]: unknown ${m[1]} "${m[2]}"`);
    });
  }
  return errors;
}

/**
 * Resolves the resolver into one merged token document for a given modifier input (e.g. { theme: 'dark' }).
 */
function resolveWithResolver(resolver, inputs, readRef) {
  const loadSources = (sources) => sources.map((s) => (isPlainObject(s) && '$ref' in s ? readRef(s.$ref) : s));
  const layers = [];
  for (const item of resolver.resolutionOrder) {
    const ref = item.$ref;
    const m = /^#\/(sets|modifiers)\/(.+)$/.exec(ref || '');
    if (!m) continue;
    if (m[1] === 'sets') {
      layers.push(...loadSources(resolver.sets[m[2]].sources));
    } else {
      const mod = resolver.modifiers[m[2]];
      const ctxName = inputs[m[2]] || mod.default;
      layers.push(...loadSources(mod.contexts[ctxName]));
    }
  }
  return mergeTokenDocs(...layers);
}

/**
 * Loads base + theme token files via the DTCG 2025.10 Resolver.
 * @param {string} [rootDir]
 */
export function loadTokenSources(rootDir = ROOT) {
  const tokensDir = path.join(rootDir, 'tokens');
  const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(tokensDir, rel), 'utf8'));
  const resolver = readJson('design-tokens.resolver.json');
  const files = {};
  const readRef = (rel) => {
    if (!files[rel]) files[rel] = readJson(rel);
    return files[rel];
  };
  const themeMod = resolver.modifiers && resolver.modifiers.theme;
  const contexts = themeMod ? Object.keys(themeMod.contexts) : [];
  const resolved = {};
  for (const ctx of contexts) resolved[ctx] = resolveWithResolver(resolver, { theme: ctx }, readRef);
  return { resolver, tokensDir, files, light: resolved.light, dark: resolved.dark };
}

function srgbToLinear(c) {
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function colorToRgb(doc, val, baseRgb, label) {
  const resolved = resolveValue(doc, val);
  if (!isPlainObject(resolved) || !Array.isArray(resolved.components)) {
    throw new Error(`Cannot resolve color components for ${label}`);
  }
  const alpha = typeof resolved.alpha === 'number' ? resolved.alpha : 1;
  if (alpha < 1) {
    if (!baseRgb) throw new Error(`Translucent color ${label} requires an opaque backdrop`);
    return [0, 1, 2].map((i) => resolved.components[i] * alpha + baseRgb[i] * (1 - alpha));
  }
  return [...resolved.components];
}

function wcagContrastRatio(rgb1, rgb2) {
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * Audits WCAG 2.1 AA contrast for both theme contexts:
 *  - 1.4.3 text contrast (>= 4.5:1)
 *  - 1.4.11 non-text contrast (>= 3:1) for interactive borders, focus ring and chart series
 * @param {{ light: Record<string, any>, dark: Record<string, any> }} docs merged resolver outputs
 */
export function auditWcagContrast(docs) {
  const results = [];
  const failures = [];
  const SURFACES = ['bg', 'card', 'cardSubtle'];

  for (const mode of ['light', 'dark']) {
    const doc = docs[mode];
    const tv = (p) => getToken(doc, `theme.${p}`);
    const rgbOf = (val, label, backdrop) => colorToRgb(doc, val, backdrop, label);
    const surfaceRgb = Object.fromEntries(SURFACES.map((s) => [s, rgbOf(tv(s), `theme.${s}`)]));

    const add = (criterion, name, fgRgb, bgRgb, min) => {
      const ratio = Math.round(wcagContrastRatio(fgRgb, bgRgb) * 100) / 100;
      const pass = ratio >= min;
      const entry = { mode, criterion, name: `${mode}: ${name}`, ratio, min, pass };
      results.push(entry);
      if (!pass) failures.push(entry);
    };

    // 1.4.3 Text contrast
    for (const fgKey of ['text', 'textSecondary', 'textMuted']) {
      for (const s of SURFACES) add('1.4.3', `${fgKey} on ${s}`, rgbOf(tv(fgKey), fgKey, surfaceRgb[s]), surfaceRgb[s], 4.5);
    }
    for (const s of ['card', 'cardSubtle']) add('1.4.3', `accent on ${s}`, rgbOf(tv('accent'), 'accent', surfaceRgb[s]), surfaceRgb[s], 4.5);
    const accentSoftRgb = rgbOf(tv('accentSoft'), 'accentSoft', surfaceRgb.card);
    add('1.4.3', 'accent on accentSoft (over card)', rgbOf(tv('accent'), 'accent', accentSoftRgb), accentSoftRgb, 4.5);
    const accentSolidRgb = rgbOf(tv('accentSolid'), 'accentSolid');
    add('1.4.3', 'accentOnSolid on accentSolid', rgbOf(tv('accentOnSolid'), 'accentOnSolid', accentSolidRgb), accentSolidRgb, 4.5);
    for (const st of ['success', 'warning', 'danger', 'info']) {
      const fg = tv(`status.${st}.fg`);
      add('1.4.3', `status.${st}.fg on card`, rgbOf(fg, `${st}.fg`, surfaceRgb.card), surfaceRgb.card, 4.5);
      for (const s of ['card', 'bg']) {
        const softRgb = rgbOf(tv(`status.${st}.soft`), `${st}.soft`, surfaceRgb[s]);
        add('1.4.3', `status.${st}.fg on soft (over ${s})`, rgbOf(fg, `${st}.fg`, softRgb), softRgb, 4.5);
      }
      const solidRgb = rgbOf(tv(`status.${st}.solid`), `${st}.solid`);
      add('1.4.3', `white on status.${st}.solid`, rgbOf(getToken(doc, 'primitive.color.neutral.0'), 'neutral.0'), solidRgb, 4.5);
    }

    // 1.4.11 Non-text contrast
    for (const s of SURFACES) {
      add('1.4.11', `borderInteractive on ${s}`, rgbOf(tv('borderInteractive'), 'borderInteractive', surfaceRgb[s]), surfaceRgb[s], 3);
    }
    const ringLayers = resolveValue(doc, tv('focusRing'));
    const ringLayer = Array.isArray(ringLayers) ? ringLayers[ringLayers.length - 1] : ringLayers;
    for (const s of SURFACES) {
      add('1.4.11', `focusRing on ${s}`, rgbOf(ringLayer.color, 'focusRing', surfaceRgb[s]), surfaceRgb[s], 3);
    }
    for (let i = 1; i <= 6; i++) {
      for (const s of SURFACES) {
        add('1.4.11', `chart.series${i} on ${s}`, rgbOf(tv(`chart.series${i}`), `chart.series${i}`, surfaceRgb[s]), surfaceRgb[s], 3);
      }
    }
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
  if (typeof resolved.hex === 'string') return resolved.hex.toLowerCase();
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

function formatByType(doc, type, val) {
  switch (type) {
    case 'color':
      return formatColorCss(doc, val);
    case 'shadow':
      return formatShadowCss(doc, val);
    case 'dimension':
      return formatDimensionCss(doc, val);
    case 'duration':
      return formatDurationCss(doc, val);
    case 'number':
    case 'fontWeight':
      return String(resolveValue(doc, val));
    default:
      throw new Error(`Unsupported CSS export type: ${type}`);
  }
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
    return `${parts.slice(0, wrapAt).join(', ')},\n    ${parts.slice(wrapAt).join(', ')}`;
  }
  return parts.join(', ');
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** CSS custom property name for a theme.* token path (segments after `theme`). */
export function themeCssVar(segs) {
  if (segs[0] === 'chart') return `--kb-chart-${segs[1].replace(/^series/, '')}`;
  return `--kb-${segs.map(kebab).join('-')}`;
}

const COMPONENT_PREFIX = { button: 'btn', input: 'input', card: 'card', table: 'table', badge: 'badge' };

/** CSS custom property name for a component.* token path (segments after `component`). */
export function componentCssVar(segs) {
  const [comp, prop] = segs;
  const special = { bgPrimary: 'primary-bg', fgPrimary: 'primary-fg' };
  return `--kb-${COMPONENT_PREFIX[comp] || kebab(comp)}-${special[prop] || kebab(prop)}`;
}

function walkTokens(node, segs, out, inheritedType) {
  if (!isPlainObject(node)) return out;
  const type = node.$type || inheritedType;
  if ('$value' in node) {
    out.push({ segs, type, value: node.$value, node });
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$')) continue;
    walkTokens(v, [...segs, k], out, type);
  }
  return out;
}

function themeBlockCss(doc) {
  const lines = [];
  let lastGroup = null;
  for (const t of walkTokens(doc.theme, [], [])) {
    const group = t.segs.length > 1 ? t.segs.slice(0, -1).join('.') : (/^(text|accent|border|shadow|focus)/.exec(t.segs[0]) || ['surface'])[0];
    if (lastGroup !== null && group !== lastGroup) lines.push('');
    lastGroup = group;
    lines.push(`  ${themeCssVar(t.segs)}: ${formatByType(doc, t.type, t.value)};`);
  }
  return lines.join('\n');
}

function componentBlockCss(doc) {
  const lines = [];
  let lastComp = null;
  for (const t of walkTokens(doc.component, [], [])) {
    if (lastComp !== null && t.segs[0] !== lastComp) lines.push('');
    lastComp = t.segs[0];
    let value;
    const m = typeof t.value === 'string' ? /^\{theme\.(.+)\}$/.exec(t.value) : null;
    if (m) value = `var(${themeCssVar(m[1].split('.'))})`;
    else value = formatByType(doc, t.type, t.value);
    lines.push(`  ${componentCssVar(t.segs)}: ${value};`);
  }
  return lines.join('\n');
}

function compatBlockCss(doc) {
  const lines = [];
  for (const t of walkTokens(doc.compat, [], [])) {
    const note = t.node.$deprecated ? ` /* deprecated: ${t.node.$deprecated} */` : '';
    lines.push(`  --kb-${t.segs.join('-')}: ${formatByType(doc, t.type, t.value)};${note}`);
  }
  return lines.join('\n');
}

/**
 * Generates tokens/tokens.css deterministically from the resolver outputs.
 * @param {{ light: Record<string, any>, dark: Record<string, any> }} docs
 * @returns {string}
 */
export function generateTokensCss(docs) {
  const doc = docs.light;
  const ext = doc.$extensions?.['org.ai-ui-kb'] || {};
  const version = ext.version || '3.1.0';

  const c = (p) => formatColorCss(doc, getToken(doc, p));
  const d = (p) => formatDimensionCss(doc, getToken(doc, p));
  const dur = (p) => formatDurationCss(doc, getToken(doc, p));
  const num = (p) => resolveValue(doc, getToken(doc, p));
  const bez = (p) => `cubic-bezier(${resolveValue(doc, getToken(doc, p)).join(', ')})`;

  const typoRoleLines = (role, cssSlug) => {
    const t = getToken(doc, `semantic.typography.${role}`);
    return [
      `  --kb-text-${cssSlug}: ${formatDimensionCss(doc, t.fontSize)};`,
      `  --kb-text-${cssSlug}-weight: ${resolveValue(doc, t.fontWeight)};`,
      `  --kb-text-${cssSlug}-leading: ${resolveValue(doc, t.lineHeight)};`,
      `  --kb-text-${cssSlug}-tracking: ${formatDimensionCss(doc, t.letterSpacing)};`,
    ].join('\n');
  };

  const neutralSteps = ['0', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
  const spacingSteps = ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16'];
  const saturatePct = Math.round(num('primitive.blur.saturate') * 100);

  return `/**
 * ai-ui-kb Design Tokens v${version} (W3C DTCG 2025.10 · WCAG 2.1 AA)
 * Spec: https://www.designtokens.org/tr/2025.10/format/
 * Source of truth: tokens/design-tokens.resolver.json
 *   -> tokens/design-tokens.json + tokens/themes/{light,dark}.tokens.json
 * Generated via npm run tokens — do not edit by hand.
 * Repository: https://github.com/zlz3907/ai-ui-kb
 * License: MIT
 */

:root {
  /* ==========================================================================
     1. Tier 1 · Primitive Neutral Scale (Pure Tailwind Slate 0–950)
     ========================================================================== */
${neutralSteps.map((s) => `  --kb-neutral-${s}: ${c(`primitive.color.neutral.${s}`)};`).join('\n')}

  /* ==========================================================================
     2. Tier 1 · Primitive Spacing (4px Grid), Breakpoints & Radius
     ========================================================================== */
${spacingSteps.map((s) => `  --kb-space-${s}: ${d(`primitive.spacing.${s}`)};`).join('\n')}
  --kb-touch-min: ${d('primitive.spacing.touchMin')};

${['xs', 'sm', 'md', 'lg', 'xl'].map((s) => `  --kb-bp-${s}: ${d(`primitive.breakpoint.${s}`)};`).join('\n')}

${['none', 'xs', 'sm', 'md', 'lg', 'xl', 'pill'].map((s) => `  --kb-radius-${s}: ${d(`primitive.radius.${s}`)};`).join('\n')}

  /* ==========================================================================
     3. Tier 1 · Backdrop Blur, Opacity, Z-Index & Motion Physics
     ========================================================================== */
${['sm', 'md', 'lg'].map((s) => `  --kb-blur-${s}: ${d(`primitive.blur.${s}`)};`).join('\n')}
  --kb-glass-filter: blur(var(--kb-blur-md)) saturate(${saturatePct}%);

${['disabled', 'muted', 'subtle'].map((s) => `  --kb-opacity-${s}: ${num(`primitive.opacity.${s}`)};`).join('\n')}

${['base', 'dropdown', 'sticky', 'overlay', 'modal', 'popover', 'toast'].map((s) => `  --kb-z-${s}: ${num(`primitive.zIndex.${s}`)};`).join('\n')}

${['instant', 'fast', 'base', 'slow', 'ambient'].map((s) => `  --kb-duration-${s}: ${dur(`primitive.motion.duration.${s}`)};`).join('\n')}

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

${['regular', 'medium', 'semibold', 'bold', 'extrabold'].map((s) => `  --kb-weight-${s}: ${num(`primitive.fontWeight.${s}`)};`).join('\n')}

${['tight', 'snug', 'normal'].map((s) => `  --kb-leading-${s}: ${num(`primitive.leading.${s}`)};`).join('\n')}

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
     5. Tier 2 · Theme (Resolver modifier "theme" = light · WCAG 2.1 AA)
     ========================================================================== */
${themeBlockCss(docs.light)}

  /* ==========================================================================
     6. Tier 3 · Component Contract Tokens (mode-agnostic, follow theme)
     ========================================================================== */
${componentBlockCss(doc)}

  /* ==========================================================================
     7. Compat · Skin Aliases & Deprecated Legacy Variables (from compat.*)
     ========================================================================== */
${compatBlockCss(doc)}
}

/* Resolver modifier "theme" = dark */
[data-theme="dark"] {
${themeBlockCss(docs.dark)}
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

/* Accessible keyboard focus indicator (WCAG 2.4.7 / 1.4.11, ring >= 3:1) */
.kb-focus-ring:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--kb-focus-ring);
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
  border: 1px solid var(--kb-border-interactive);
  border-radius: var(--kb-radius-sm);
  padding: 0 30px 0 10px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 12px 12px;
  cursor: pointer;
}

.kb-select:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--kb-focus-ring);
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

function countTokens(node) {
  return walkTokens(node, [], []).length;
}

/**
 * Full build report: resolver + per-file structure + resolved reference integrity + WCAG + CSS.
 * @param {string} [rootDir]
 */
export function buildTokenReport(rootDir = ROOT) {
  const src = loadTokenSources(rootDir);
  const errors = [];
  for (const e of validateResolver(src.resolver, src.tokensDir)) errors.push(e);
  for (const [rel, fileDoc] of Object.entries(src.files)) {
    for (const e of validateDtcg202510(fileDoc, { checkRefs: false }).errors) errors.push(`${rel}: ${e}`);
  }
  let total = 0;
  const counts = {};
  for (const [rel, fileDoc] of Object.entries(src.files)) {
    counts[rel] = countTokens(fileDoc);
    total += counts[rel];
  }
  for (const mode of ['light', 'dark']) {
    if (!src[mode]) {
      errors.push(`resolver: missing theme context "${mode}"`);
      continue;
    }
    for (const e of validateDtcg202510(src[mode], { checkRefs: true }).errors) errors.push(`[resolved theme=${mode}] ${e}`);
  }
  if (errors.length) return { errors, tokenCount: total, counts, wcag: null, css: null };
  const wcag = auditWcagContrast(src);
  const css = generateTokensCss(src);
  return { errors, tokenCount: total, counts, wcag, css };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const cssPath = path.join(ROOT, 'tokens/tokens.css');
  const report = buildTokenReport(ROOT);

  if (report.errors.length > 0) {
    console.error(`W3C DTCG 2025.10 validation failed (${report.errors.length} error(s)):`);
    for (const err of report.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  const { wcag } = report;
  if (wcag.failures.length > 0) {
    console.error(`WCAG 2.1 AA contrast gate failed (${wcag.failures.length}/${wcag.total} failures):`);
    for (const f of wcag.failures) console.error(`  - [${f.criterion}] ${f.name}: ${f.ratio}:1 (expected >= ${f.min}:1)`);
    process.exit(1);
  }

  const textCount = wcag.results.filter((r) => r.criterion === '1.4.3').length;
  const nonTextCount = wcag.results.length - textCount;
  const summary = `W3C DTCG 2025.10 + Resolver valid (${report.tokenCount} tokens), WCAG AA ${wcag.passed}/${wcag.total} (1.4.3 text ${textCount} · 1.4.11 non-text ${nonTextCount})`;

  if (checkOnly) {
    const currentCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
    if (currentCss !== report.css) {
      console.error('tokens/tokens.css is out of sync with the token sources. Run `npm run tokens`.');
      process.exit(1);
    }
    console.log(`✓ ${summary} & tokens/tokens.css parity OK`);
    return;
  }

  fs.writeFileSync(cssPath, report.css, 'utf8');
  console.log(`✓ ${summary} & generated tokens/tokens.css`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
