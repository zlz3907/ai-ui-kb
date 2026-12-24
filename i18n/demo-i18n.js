/**
 * ai-ui-kb Zero-Dependency Multi-Locale Presentation Engine for All Demos (8 Locales)
 *
 * Features:
 * - Zero interference with native demo JS logic/state machines
 * - Works both standalone (?lang=en / localStorage['ai-ui-kb-lang']) and embedded in index.html iframes
 * - Live zero-reload switching via postMessage({ type: 'ai-ui-kb-lang', lang })
 * - 3-tier translation: Exact hash -> Auto numeric template -> Delimiter/phrase fallback
 * - Instant lossless Chinese restoration via WeakMap when toggling back to ZH
 * - 0 KB fetch overhead in default Chinese mode
 */
(function (global) {
  if (global.__AI_UI_KB_DEMO_I18N_LOADED__) return;
  global.__AI_UI_KB_DEMO_I18N_LOADED__ = true;

  const STORAGE_KEY = 'ai-ui-kb-lang';
  const CJK_RE = /[\u4e00-\u9fa5]/;
  const LOCALE_CODE_RE = /^[a-z]{2}(?:-[A-Za-z0-9]{2,4})?$/;
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tip', 'data-label'];
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);

  const DEFAULT_LOCALES = {
    defaultLocale: 'zh',
    fallbackLocale: 'en',
    locales: [
      { code: 'zh', htmlLang: 'zh-CN', dir: 'ltr', matchPrefixes: ['zh'], isSource: true, usesCjk: true },
      { code: 'en', htmlLang: 'en', dir: 'ltr', matchPrefixes: ['en'], isSource: false, usesCjk: false }
    ]
  };

  const origText = new WeakMap();
  const origAttrs = new WeakMap();
  const translatedText = new WeakMap();
  const translatedAttrs = new WeakMap();
  let origTitle = null;
  let translatedTitle = null;

  function detectLangHint() {
    try {
      const qp = new URLSearchParams(location.search).get('lang');
      if (qp && LOCALE_CODE_RE.test(qp)) return qp;
      if (window.parent && window.parent !== window && window.parent.AiUiI18n) {
        const pl = window.parent.AiUiI18n.getLocale();
        if (pl && LOCALE_CODE_RE.test(pl)) return pl;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LOCALE_CODE_RE.test(saved)) return saved;
      const nav = String(navigator.language || '').toLowerCase();
      if (nav && !nav.startsWith('zh')) return 'en';
    } catch {
      // ignore cross-origin or storage errors
    }
    return 'zh';
  }

  function detectBaseAndCat() {
    // Resolve base path from this script's own src so it works on root, GitHub Pages subpaths, or nested folders
    const scripts = document.getElementsByTagName('script');
    let base = '../../i18n/demos/';
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].getAttribute('src') || '';
      if (src.includes('demo-i18n.js')) {
        base = src.replace(/demo-i18n\.js(\?.*)?$/, 'demos/');
        break;
      }
    }
    const p = location.pathname.replace(/\\/g, '/');
    let cat = 'templates';
    const m = p.match(/\/components\/([^/]+)\//);
    if (m) cat = m[1];
    else if (p.includes('/templates/')) cat = 'templates';
    return { base, cat };
  }

  function getSharedCache() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.__AI_UI_KB_DEMO_CACHE__ = window.parent.__AI_UI_KB_DEMO_CACHE__ || {};
        return window.parent.__AI_UI_KB_DEMO_CACHE__;
      }
    } catch {
      // cross-origin parent
    }
    global.__AI_UI_KB_DEMO_CACHE__ = global.__AI_UI_KB_DEMO_CACHE__ || {};
    return global.__AI_UI_KB_DEMO_CACHE__;
  }

  function fetchJsonCached(url) {
    let absUrl = url;
    try { absUrl = new URL(url, location.href).href; } catch {}
    const cache = getSharedCache();
    if (!cache[absUrl]) {
      let fetcher = fetch;
      try {
        if (window.parent && window.parent !== window && typeof window.parent.fetch === 'function') {
          fetcher = window.parent.fetch.bind(window.parent);
        }
      } catch {}
      cache[absUrl] = fetcher(absUrl, { cache: 'default' })
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => {
          delete cache[absUrl];
          return {};
        });
    }
    return cache[absUrl];
  }

  const NUM_RE = /\d+(?:[.,]\d+)*/g;

  function buildEngine(commonDict, catDict, lang, localeMeta) {
    const exact = Object.assign({}, commonDict || {}, catDict || {});
    const numTemplates = new Map();
    const phrases = [];
    const isEnLocale = lang === 'en';
    const usesCjk = Boolean(localeMeta && localeMeta.usesCjk);

    for (const [k, v] of Object.entries(exact)) {
      if (typeof v !== 'string' || !k) continue;
      // Build auto-numeric template if both key and value contain the exact same count of numbers
      const kNums = k.match(NUM_RE);
      const vNums = v.match(NUM_RE);
      if (kNums && vNums && kNums.length === vNums.length && kNums.length <= 4) {
        let ki = 0;
        const kTpl = k.replace(NUM_RE, () => `{#${ki++}}`);
        if (!numTemplates.has(kTpl)) {
          let vi = 0;
          const vTpl = v.replace(NUM_RE, () => `{#${vi++}}`);
          numTemplates.set(kTpl, vTpl);
        }
      }
      // Collect phrase dictionary for fallback substitution (strictly >= 2 chars so 1-char keys never corrupt words)
      if (CJK_RE.test(k) && k.length >= 2 && k.length <= 80) {
        phrases.push([k, v]);
      }
    }
    // Longest CJK phrases first for accurate greedy replacement
    phrases.sort((a, b) => b[0].length - a[0].length);

    const LOCALE_UNITS = {
      en: {
        '项': ' items', '条': ' items', '单': ' orders', '日': '', '号': '', '人': ' users',
        '次': ' runs', '份': ' docs', '笔': ' txns', '套': ' kits', '件': ' pcs', '组': ' groups',
        '列': ' cols', '行': ' rows', '页': ' pages', '个': '', '天': 'd', '月': 'mo', '年': '',
        '户': ' accts', '分': ' pts', '席': ' seats', '台': ' hosts', '卷': ' vols', '停': ' off'
      },
      'pt-BR': {
        '项': ' itens', '条': ' itens', '单': ' pedidos', '日': '', '号': '', '人': ' usuários',
        '次': ' execs', '份': ' docs', '笔': ' txns', '套': ' kits', '件': ' pçs', '组': ' grupos',
        '列': ' cols', '行': ' linhas', '页': ' págs', '个': '', '天': 'd', '月': 'm', '年': '',
        '户': ' contas', '分': ' pts', '席': ' assentos', '台': ' hosts', '卷': ' vols', '停': ' off'
      },
      id: {
        '项': ' item', '条': ' item', '单': ' order', '日': '', '号': '', '人': ' pengguna',
        '次': ' kali', '份': ' dok', '笔': ' txn', '套': ' kit', '件': ' pcs', '组': ' grup',
        '列': ' kol', '行': ' baris', '页': ' hal', '个': '', '天': 'h', '月': 'bln', '年': '',
        '户': ' akun', '分': ' poin', '席': ' kursi', '台': ' host', '卷': ' vol', '停': ' off'
      },
      es: {
        '项': ' ítems', '条': ' ítems', '单': ' pedidos', '日': '', '号': '', '人': ' usuarios',
        '次': ' ejecs', '份': ' docs', '笔': ' txns', '套': ' kits', '件': ' pzas', '组': ' grupos',
        '列': ' cols', '行': ' filas', '页': ' págs', '个': '', '天': 'd', '月': 'm', '年': '',
        '户': ' cuentas', '分': ' pts', '席': ' asientos', '台': ' hosts', '卷': ' vols', '停': ' off'
      },
      ru: {
        '项': ' эл.', '条': ' зап.', '单': ' зак.', '日': '', '号': '', '人': ' чел.',
        '次': ' раз', '份': ' док.', '笔': ' оп.', '套': ' наб.', '件': ' шт.', '组': ' гр.',
        '列': ' кол.', '行': ' стр.', '页': ' с.', '个': '', '天': 'д', '月': 'м', '年': '',
        '户': ' сч.', '分': ' б.', '席': ' мест', '台': ' узл.', '卷': ' том.', '停': ' выкл'
      },
      th: {
        '项': ' รายการ', '条': ' รายการ', '单': ' ออเดอร์', '日': '', '号': '', '人': ' คน',
        '次': ' ครั้ง', '份': ' ฉบับ', '笔': ' รายการ', '套': ' ชุด', '件': ' ชิ้น', '组': ' กลุ่ม',
        '列': ' คอล.', '行': ' แถว', '页': ' หน้า', '个': '', '天': 'วัน', '月': 'ด.', '年': '',
        '户': ' บัญชี', '分': ' คะแนน', '席': ' ที่นั่ง', '台': ' โฮสต์', '卷': ' โวล.', '停': ' ปิด'
      }
    };
    const UNIT_MAP = LOCALE_UNITS[lang] || LOCALE_UNITS.en;

    function lookupDirect(s) {
      if (exact[s] !== undefined) return exact[s];
      // Auto-numeric template match
      const nums = s.match(NUM_RE);
      if (nums && nums.length <= 4) {
        let i = 0;
        const tpl = s.replace(NUM_RE, () => `{#${i++}}`);
        const hit = numTemplates.get(tpl);
        if (hit !== undefined) {
          return hit.replace(/\{#(\d+)\}/g, (_, idx) => nums[Number(idx)] ?? '');
        }
      }
      return null;
    }

    function translateText(raw) {
      if (!raw || !CJK_RE.test(raw)) return raw;
      const lead = (raw.match(/^\s*/) || [''])[0];
      const trail = (raw.match(/\s*$/) || [''])[0];
      let core = raw.trim().replace(/\s+/g, ' ');
      if (!core) return raw;

      const direct = lookupDirect(core);
      if (direct !== null) return lead + direct + trail;

      // Try splitting by common UI separators and translating each part
      const sepRe = /(\s*[·|—–→←↗/]\s*|[：:]\s*|[（()）])/g;
      if (sepRe.test(core)) {
        const parts = core.split(sepRe);
        let changed = false;
        const rebuilt = parts.map((part) => {
          if (!part || !CJK_RE.test(part)) {
            if (!usesCjk) {
              if (part === '：') return ': ';
              if (part === '（') return ' (';
              if (part === '）') return ')';
            }
            return part;
          }
          const t = part.trim();
          const hit = lookupDirect(t);
          if (hit !== null) {
            changed = true;
            return hit;
          }
          return part;
        }).join('').replace(/\s{2,}/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
        if (changed && !CJK_RE.test(rebuilt)) return lead + rebuilt + trail;
        if (changed) core = rebuilt; // fall through to phrase replacement on residual CJK
      }

      // Longest-match multi-char CJK phrase fallback (single-pass placeholder tokens prevent Kanji cross-corruption)
      let out = core;
      const tokens = [];
      for (let i = 0; i < phrases.length && CJK_RE.test(out); i++) {
        const [src, dst] = phrases[i];
        if (out.includes(src)) {
          const tok = `\u0000${tokens.length}\u0000`;
          tokens.push(dst);
          out = out.split(src).join(tok);
        }
      }
      if (tokens.length) {
        out = out.replace(/\u0000(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] ?? '');
      }
      // Non-CJK unit & Wan suffix fallback
      if (!usesCjk && CJK_RE.test(out)) {
        out = out
          .replace(/共\s*(\d+)/g, '$1')
          .replace(/(\d+(?:\.\d+)?)\s*万(?![\u4e00-\u9fa5])/g, (_, n) => {
            const num = parseFloat(n);
            if (!num) return '0';
            return num >= 100 ? (num / 100).toFixed(2).replace(/\.?0+$/, '') + 'M' : (num * 10).toFixed(1).replace(/\.0$/, '') + 'K';
          })
          .replace(/(\d+)\s*([项条单日号人次份笔套件组列行页个天月年户分席台卷停])(?![\u4e00-\u9fa5])/g, (_, n, u) => n + (UNIT_MAP[u] ?? ''))
          .replace(/(^|\s)与(\s|$)/g, '$1&$2');
      }
      // Clean Chinese punctuation & spacing left around translated segments (non-CJK locales only)
      if (!usesCjk && out !== core) {
        if (isEnLocale) {
          out = out.replace(/([a-z0-9])(Subtotal|Total|Avg|Max|Min)\b/g, '$1 $2');
        }
        out = out
          .replace(/([A-Za-z0-9])「/g, '$1 "')
          .replace(/：/g, ': ')
          .replace(/，/g, ', ')
          .replace(/。/g, '.')
          .replace(/（/g, ' (')
          .replace(/）/g, ')')
          .replace(/「|」/g, '"')
          .replace(/、/g, ', ')
          .replace(/\s{2,}/g, ' ')
          .trim();
      }
      return lead + out + trail;
    }

    return { translateText };
  }

  let currentLang = detectLangHint();
  let appliedLang = null;
  let localesConfig = DEFAULT_LOCALES;
  let localesPromise = null;
  const engines = new Map();
  const enginePromises = new Map();
  let observer = null;
  let isApplying = false;
  let pendingRaf = false;

  async function ensureLocalesConfig() {
    try {
      if (window.parent && window.parent !== window && window.parent.AiUiI18n && typeof window.parent.AiUiI18n.getLocales === 'function') {
        const list = window.parent.AiUiI18n.getLocales();
        if (Array.isArray(list) && list.length) {
          const def = list.find((l) => l.isSource) || list[0];
          localesConfig = { defaultLocale: def.code, fallbackLocale: 'en', locales: list };
          return localesConfig;
        }
      }
    } catch {}
    if (!localesPromise) {
      const { base } = detectBaseAndCat();
      localesPromise = fetchJsonCached(base + '../locales.json').then((cfg) => {
        if (cfg && Array.isArray(cfg.locales) && cfg.locales.length) {
          localesConfig = cfg;
        }
        return localesConfig;
      });
    }
    return localesPromise;
  }

  function getLocaleMeta(lang) {
    const list = localesConfig.locales || DEFAULT_LOCALES.locales;
    return list.find((l) => l.code === lang) || { code: lang, htmlLang: lang, dir: 'ltr', isSource: lang === 'zh', usesCjk: lang === 'zh' };
  }

  function isSourceLang(lang) {
    const meta = getLocaleMeta(lang);
    return meta.isSource !== undefined ? Boolean(meta.isSource) : lang === (localesConfig.defaultLocale || 'zh');
  }

  async function ensureEngine(lang) {
    if (engines.has(lang)) return engines.get(lang);
    if (!enginePromises.has(lang)) {
      const { base, cat } = detectBaseAndCat();
      const meta = getLocaleMeta(lang);
      const p = Promise.all([
        fetchJsonCached(base + 'common.' + lang + '.json'),
        fetchJsonCached(base + cat + '.' + lang + '.json')
      ]).then(([commonDict, catDict]) => {
        const eng = buildEngine(commonDict, catDict, lang, meta);
        engines.set(lang, eng);
        return eng;
      });
      enginePromises.set(lang, p);
    }
    return enginePromises.get(lang);
  }

  function processElementAttrs(el, toTranslated, eng, lang) {
    if (!el || el.nodeType !== 1) return;
    if (toTranslated && eng) {
      let saved = origAttrs.get(el);
      let trMap = translatedAttrs.get(el);
      if (!trMap || trMap.lang !== lang) {
        trMap = { lang, attrs: {} };
        translatedAttrs.set(el, trMap);
      }
      for (const attr of ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const cur = el.getAttribute(attr);
        if (!cur) continue;
        if (trMap.attrs[attr] === cur) continue;
        if (CJK_RE.test(cur)) {
          if (!saved) { saved = {}; origAttrs.set(el, saved); }
          saved[attr] = cur;
          const next = eng.translateText(cur);
          trMap.attrs[attr] = next;
          if (next !== cur) el.setAttribute(attr, next);
        }
      }
      // Also translate <input> / <textarea> prefilled Chinese values when not actively focused
      if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && document.activeElement !== el) {
        const cur = el.value;
        if (cur && trMap.attrs.__value !== cur && CJK_RE.test(cur)) {
          if (!saved) { saved = {}; origAttrs.set(el, saved); }
          saved.__value = cur;
          const next = eng.translateText(cur);
          trMap.attrs.__value = next;
          if (next !== cur) el.value = next;
        }
      }
    } else {
      translatedAttrs.delete(el);
      const saved = origAttrs.get(el);
      if (saved) {
        for (const attr of ATTRS) {
          if (saved[attr] !== undefined && el.hasAttribute(attr)) {
            el.setAttribute(attr, saved[attr]);
          }
        }
        if (saved.__value !== undefined && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
          el.value = saved.__value;
        }
      }
    }
  }

  function walkAndApply(root, toTranslated, eng, lang) {
    if (!root) return;
    if (root.nodeType === 1) {
      if (SKIP_TAGS.has(root.tagName)) return;
      processElementAttrs(root, toTranslated, eng, lang);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1 && SKIP_TAGS.has(node.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1) {
        processElementAttrs(node, toTranslated, eng, lang);
      } else if (node.nodeType === 3) {
        const val = node.nodeValue;
        if (!val) continue;
        if (toTranslated && eng) {
          const prevTr = translatedText.get(node);
          if (prevTr && prevTr.lang === lang && prevTr.value === val) continue;
          if (CJK_RE.test(val)) {
            origText.set(node, val);
            const next = eng.translateText(val);
            translatedText.set(node, { lang, value: next });
            if (next !== val) node.nodeValue = next;
          }
        } else {
          translatedText.delete(node);
          const saved = origText.get(node);
          if (saved !== undefined && node.nodeValue !== saved) {
            node.nodeValue = saved;
          }
        }
      }
    }
  }

  function applyDocument(toTranslated, eng, lang, meta) {
    if (!document.body) return;
    isApplying = true;
    try {
      const m = meta || getLocaleMeta(lang || currentLang);
      const code = lang || currentLang;
      document.documentElement.setAttribute('data-lang', code);
      document.documentElement.lang = (m && m.htmlLang) || code;
      document.documentElement.dir = (m && m.dir) || 'ltr';
      if (toTranslated && eng) {
        if (origTitle === null) origTitle = document.title;
        if (!(translatedTitle && translatedTitle.lang === code && translatedTitle.value === document.title) && CJK_RE.test(document.title)) {
          const nextTitle = eng.translateText(document.title);
          translatedTitle = { lang: code, value: nextTitle };
          document.title = nextTitle;
        }
      } else {
        translatedTitle = null;
        if (origTitle !== null) {
          document.title = origTitle;
        }
      }
      walkAndApply(document.body, toTranslated, eng, code);
      appliedLang = toTranslated ? code : (localesConfig.defaultLocale || 'zh');
    } finally {
      isApplying = false;
    }
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(() => {
      if (isApplying || isSourceLang(currentLang)) return;
      const eng = engines.get(currentLang);
      if (!eng) return;
      if (!pendingRaf) {
        pendingRaf = true;
        Promise.resolve().then(() => {
          pendingRaf = false;
          if (!isSourceLang(currentLang)) {
            const activeEng = engines.get(currentLang);
            if (activeEng) applyDocument(true, activeEng, currentLang);
          }
        });
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS
    });
  }

  async function setLang(next) {
    if (!next || !LOCALE_CODE_RE.test(next)) return;
    currentLang = next;
    await ensureLocalesConfig();
    if (currentLang !== next) return; // superseded by newer call
    const meta = getLocaleMeta(next);
    if (isSourceLang(next)) {
      applyDocument(false, null, next, meta);
      return;
    }
    // Restore source Chinese strings before applying another non-source locale
    if (appliedLang && appliedLang !== next && !isSourceLang(appliedLang)) {
      const srcCode = localesConfig.defaultLocale || 'zh';
      applyDocument(false, null, srcCode, getLocaleMeta(srcCode));
    }
    const eng = await ensureEngine(next);
    if (currentLang !== next) return;
    applyDocument(true, eng, next, meta);
    startObserver();
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'ai-ui-kb-lang' && typeof e.data.lang === 'string' && LOCALE_CODE_RE.test(e.data.lang)) {
      setLang(e.data.lang);
    }
  });

  let readyResolve = null;
  let readyPromise = new Promise((r) => { readyResolve = r; });

  function boot() {
    if (!isSourceLang(currentLang)) {
      setLang(currentLang).finally(() => readyResolve && readyResolve());
    } else {
      const meta = getLocaleMeta(currentLang);
      document.documentElement.setAttribute('data-lang', currentLang);
      document.documentElement.lang = (meta && meta.htmlLang) || currentLang;
      readyResolve && readyResolve();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.AiUiDemoI18n = {
    setLang,
    getLang: () => currentLang,
    ready: readyPromise
  };
})(window);
