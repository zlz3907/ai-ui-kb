/**
 * ai-ui-kb Zero-Dependency Multi-Locale Frontend i18n Engine
 * Reads ./i18n/locales.json + lazily loads UI & registry dictionaries per locale.
 */
(function (global) {
  const STORAGE_KEY = 'ai-ui-kb-lang';
  const ASSET_VER = '3.6.1';

  const DEFAULT_CONFIG = {
    defaultLocale: 'zh',
    fallbackLocale: 'en',
    locales: [
      {
        code: 'zh',
        htmlLang: 'zh-CN',
        shortLabel: '中文',
        nativeName: '简体中文',
        dir: 'ltr',
        matchPrefixes: ['zh'],
        isSource: true,
        usesCjk: true
      },
      {
        code: 'en',
        htmlLang: 'en',
        shortLabel: 'EN',
        nativeName: 'English',
        dir: 'ltr',
        matchPrefixes: ['en'],
        isSource: false,
        usesCjk: false
      }
    ]
  };

  let config = DEFAULT_CONFIG;
  let baseDir = './i18n/';
  const dicts = Object.create(null);
  const dictPromises = Object.create(null);
  const registryDicts = Object.create(null);
  const registryPromises = Object.create(null);
  const listeners = new Set();

  function getLocales() {
    return Array.isArray(config.locales) && config.locales.length ? config.locales : DEFAULT_CONFIG.locales;
  }

  function getLocaleMeta(code) {
    const list = getLocales();
    return list.find((l) => l.code === code) || list[0];
  }

  function isSupported(code) {
    return Boolean(code && getLocales().some((l) => l.code === code));
  }

  function matchNavigatorLocale() {
    const list = getLocales();
    const candidates = (Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || '']
    ).map((x) => String(x || '').toLowerCase()).filter(Boolean);

    // Match longest prefix first so e.g. zh-tw matches before zh
    const rules = [];
    for (const loc of list) {
      const prefixes = Array.isArray(loc.matchPrefixes) && loc.matchPrefixes.length ? loc.matchPrefixes : [loc.code];
      for (const p of prefixes) {
        rules.push({ prefix: String(p).toLowerCase(), code: loc.code });
      }
    }
    rules.sort((a, b) => b.prefix.length - a.prefix.length);

    for (const lang of candidates) {
      for (const r of rules) {
        if (lang === r.prefix || lang.startsWith(r.prefix + '-')) {
          return r.code;
        }
      }
    }
    if (candidates.length) {
      const fb = config.fallbackLocale;
      if (isSupported(fb)) return fb;
    }
    return config.defaultLocale || list[0].code;
  }

  function detectLocale() {
    try {
      const qp = new URLSearchParams(location.search).get('lang');
      if (isSupported(qp)) return qp;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isSupported(saved)) return saved;
      return matchNavigatorLocale();
    } catch {
      return config.defaultLocale || 'zh';
    }
  }

  let locale = detectLocale();

  function resolveKey(obj, path) {
    if (!obj || !path) return undefined;
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function interpolate(str, params) {
    if (typeof str !== 'string' || !params) return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : '{' + k + '}'));
  }

  function t(key, params) {
    const order = [locale, config.fallbackLocale, config.defaultLocale];
    const tried = new Set();
    for (const code of order) {
      if (!code || tried.has(code)) continue;
      tried.add(code);
      const val = resolveKey(dicts[code], key);
      if (val !== undefined) return typeof val === 'string' ? interpolate(val, params) : val;
    }
    return key;
  }

  function loadDict(code) {
    if (!isSupported(code)) return Promise.resolve(null);
    if (dicts[code]) return Promise.resolve(dicts[code]);
    if (!dictPromises[code]) {
      dictPromises[code] = fetch(baseDir + code + '.json?v=' + ASSET_VER, { cache: 'no-cache' })
        .then((res) => (res.ok ? res.json() : {}))
        .then((data) => { dicts[code] = data || {}; return dicts[code]; })
        .catch(() => ({}));
    }
    return dictPromises[code];
  }

  function loadRegistryDict(code) {
    const meta = getLocaleMeta(code);
    if (!meta || meta.isSource) return Promise.resolve(null);
    if (registryDicts[code]) return Promise.resolve(registryDicts[code]);
    if (!registryPromises[code]) {
      registryPromises[code] = fetch(baseDir + 'registry.' + code + '.json?v=' + ASSET_VER, { cache: 'no-cache' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => { if (data) registryDicts[code] = data; return data; })
        .catch(() => null);
    }
    return registryPromises[code];
  }

  async function ensureLocaleAssets(code) {
    const tasks = [loadDict(code)];
    const meta = getLocaleMeta(code);
    if (meta && !meta.isSource) tasks.push(loadRegistryDict(code));
    await Promise.all(tasks);
  }

  function syncDocument() {
    const meta = getLocaleMeta(locale);
    document.documentElement.lang = (meta && meta.htmlLang) || locale;
    document.documentElement.dir = (meta && meta.dir) || 'ltr';
    const title = t('meta.title');
    if (title && title !== 'meta.title') document.title = title;
  }

  async function init(basePath) {
    baseDir = basePath || './i18n/';
    const initialGuess = detectLocale();
    const earlyAssets = ensureLocaleAssets(initialGuess);

    try {
      const res = await fetch(baseDir + 'locales.json?v=' + ASSET_VER, { cache: 'no-cache' });
      if (res.ok) {
        const loaded = await res.json();
        if (loaded && Array.isArray(loaded.locales) && loaded.locales.length) {
          config = loaded;
        }
      }
    } catch {
      // Offline file:// fallback uses DEFAULT_CONFIG
    }

    locale = detectLocale();
    await (locale === initialGuess ? earlyAssets : ensureLocaleAssets(locale));
    syncDocument();

    // Prefetch fallback/default dictionaries non-blocking in the background
    if (config.fallbackLocale && config.fallbackLocale !== locale) {
      loadDict(config.fallbackLocale);
    }
    if (config.defaultLocale && config.defaultLocale !== locale) {
      loadDict(config.defaultLocale);
    }
    return locale;
  }

  async function setLocale(next, updateUrl) {
    if (!isSupported(next)) return locale;
    await ensureLocaleAssets(next);
    locale = next;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
      if (updateUrl !== false && history && history.replaceState) {
        const u = new URL(location.href);
        u.searchParams.set('lang', locale);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      }
    } catch {
      // ignore
    }
    syncDocument();
    listeners.forEach((fn) => fn(locale));
    return locale;
  }

  async function toggleLocale() {
    const list = getLocales();
    const idx = list.findIndex((l) => l.code === locale);
    const next = list[(idx + 1) % list.length].code;
    return setLocale(next, true);
  }

  global.AiUiI18n = {
    init,
    t,
    getLocale: () => locale,
    getLocales,
    getLocaleMeta: (code) => getLocaleMeta(code || locale),
    getRegistryDict: (code) => registryDicts[code || locale] || null,
    isSourceLocale: () => Boolean(getLocaleMeta(locale)?.isSource),
    isEn: () => locale === 'en',
    setLocale,
    toggleLocale,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
})(window);
