/**
 * ai-ui-kb Zero-Dependency Frontend i18n Engine (zh / en)
 * Loads ./i18n/zh.json & ./i18n/en.json with graceful fallback, URL ?lang sync & localStorage persistence.
 */
(function (global) {
  const STORAGE_KEY = 'ai-ui-kb-lang';
  const SUPPORTED = ['zh', 'en'];
  const dicts = { zh: {}, en: {} };
  const listeners = new Set();

  function detectLocale() {
    try {
      const qp = new URLSearchParams(location.search).get('lang');
      if (SUPPORTED.includes(qp)) return qp;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) return saved;
      const nav = String(navigator.language || '').toLowerCase();
      if (nav && !nav.startsWith('zh')) return 'en';
    } catch {
      // ignore storage/URL errors
    }
    return 'zh';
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
    const val = resolveKey(dicts[locale], key);
    if (val !== undefined) return typeof val === 'string' ? interpolate(val, params) : val;
    const fb = resolveKey(dicts.zh, key);
    if (fb !== undefined) return typeof fb === 'string' ? interpolate(fb, params) : fb;
    return key;
  }

  async function init(basePath) {
    const base = basePath || './i18n/';
    await Promise.all(SUPPORTED.map(async (lang) => {
      try {
        const res = await fetch(base + lang + '.json', { cache: 'no-cache' });
        if (res.ok) dicts[lang] = await res.json();
      } catch {
        // Offline file:// fallback handled by caller
      }
    }));
    syncDocument();
    return locale;
  }

  function syncDocument() {
    document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN';
    const title = t('meta.title');
    if (title && title !== 'meta.title') document.title = title;
  }

  function setLocale(next, updateUrl) {
    if (!SUPPORTED.includes(next)) return locale;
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

  function toggleLocale() {
    return setLocale(locale === 'en' ? 'zh' : 'en', true);
  }

  global.AiUiI18n = {
    init,
    t,
    getLocale: () => locale,
    isEn: () => locale === 'en',
    setLocale,
    toggleLocale,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
})(window);
