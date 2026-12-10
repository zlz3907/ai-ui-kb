/**
 * ai-ui-kb Zero-Dependency Bilingual Presentation Engine for All 212 Demos (zh / en)
 *
 * Features:
 * - Zero interference with native demo JS logic/state machines
 * - Works both standalone (?lang=en / localStorage['ai-ui-kb-lang']) and embedded in index.html iframes
 * - Live zero-reload switching via postMessage({ type: 'ai-ui-kb-lang', lang })
 * - 3-tier translation: Exact hash -> Auto numeric template -> Delimiter/phrase fallback
 * - Instant lossless Chinese restoration via WeakMap when toggling EN -> ZH
 * - 0 KB fetch overhead in default Chinese mode
 */
(function (global) {
  if (global.__AI_UI_KB_DEMO_I18N_LOADED__) return;
  global.__AI_UI_KB_DEMO_I18N_LOADED__ = true;

  const STORAGE_KEY = 'ai-ui-kb-lang';
  const CJK_RE = /[\u4e00-\u9fa5]/;
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tip', 'data-label'];
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);

  const origText = new WeakMap();
  const origAttrs = new WeakMap();
  let origTitle = null;

  function detectLang() {
    try {
      const qp = new URLSearchParams(location.search).get('lang');
      if (qp === 'en' || qp === 'zh') return qp;
      if (window.parent && window.parent !== window && window.parent.AiUiI18n) {
        const pl = window.parent.AiUiI18n.getLocale();
        if (pl === 'en' || pl === 'zh') return pl;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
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

  function buildEngine(commonDict, catDict) {
    const exact = Object.assign({}, commonDict || {}, catDict || {});
    const numTemplates = new Map();
    const phrases = [];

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

    const UNIT_MAP = {
      '项': ' items', '条': ' items', '单': ' orders', '日': '', '号': '', '人': ' users',
      '次': ' runs', '份': ' docs', '笔': ' txns', '套': ' kits', '件': ' pcs', '组': ' groups',
      '列': ' cols', '行': ' rows', '页': ' pages', '个': '', '天': 'd', '月': 'mo', '年': '',
      '户': ' accts', '分': ' pts', '席': ' seats', '台': ' hosts', '卷': ' vols', '停': ' off'
    };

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
            if (part === '：') return ': ';
            if (part === '（') return ' (';
            if (part === '）') return ')';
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

      // Longest-match multi-char CJK phrase fallback (never substitutes 1-char keys inside words)
      let out = core;
      for (let i = 0; i < phrases.length && CJK_RE.test(out); i++) {
        const [zh, en] = phrases[i];
        if (out.includes(zh)) {
          out = out.split(zh).join(en);
        }
      }
      // Number + 1-char Chinese unit suffix & standalone connector cleanup
      if (CJK_RE.test(out)) {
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
      // Clean Chinese punctuation & spacing left around translated segments
      if (out !== core) {
        out = out
          .replace(/([a-z0-9])(Subtotal|Total|Avg|Max|Min)\b/g, '$1 $2')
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

  let currentLang = detectLang();
  let engine = null;
  let enginePromise = null;
  let observer = null;
  let isApplying = false;
  let pendingRaf = false;

  async function ensureEngine() {
    if (engine) return engine;
    if (!enginePromise) {
      const { base, cat } = detectBaseAndCat();
      enginePromise = Promise.all([
        fetchJsonCached(base + 'common.en.json'),
        fetchJsonCached(base + cat + '.en.json')
      ]).then(([commonDict, catDict]) => {
        engine = buildEngine(commonDict, catDict);
        return engine;
      });
    }
    return enginePromise;
  }

  function processElementAttrs(el, toEn) {
    if (!el || el.nodeType !== 1) return;
    if (toEn) {
      let saved = origAttrs.get(el);
      for (const attr of ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const cur = el.getAttribute(attr);
        if (!cur) continue;
        if (CJK_RE.test(cur)) {
          if (!saved) { saved = {}; origAttrs.set(el, saved); }
          saved[attr] = cur;
          const next = engine.translateText(cur);
          if (next !== cur) el.setAttribute(attr, next);
        } else if (saved && saved[attr]) {
          // Already translated
        }
      }
      // Also translate <input> / <textarea> prefilled Chinese values when not actively focused
      if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && document.activeElement !== el) {
        const cur = el.value;
        if (cur && CJK_RE.test(cur)) {
          if (!saved) { saved = {}; origAttrs.set(el, saved); }
          saved.__value = cur;
          const next = engine.translateText(cur);
          if (next !== cur) el.value = next;
        }
      }
    } else {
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

  function walkAndApply(root, toEn) {
    if (!root) return;
    if (root.nodeType === 1) {
      if (SKIP_TAGS.has(root.tagName)) return;
      processElementAttrs(root, toEn);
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
        processElementAttrs(node, toEn);
      } else if (node.nodeType === 3) {
        const val = node.nodeValue;
        if (!val) continue;
        if (toEn) {
          if (CJK_RE.test(val)) {
            origText.set(node, val);
            const next = engine.translateText(val);
            if (next !== val) node.nodeValue = next;
          }
        } else {
          const saved = origText.get(node);
          if (saved !== undefined && node.nodeValue !== saved) {
            node.nodeValue = saved;
          }
        }
      }
    }
  }

  function applyDocument(toEn) {
    if (!document.body) return;
    isApplying = true;
    try {
      document.documentElement.setAttribute('data-lang', toEn ? 'en' : 'zh');
      document.documentElement.lang = toEn ? 'en' : 'zh-CN';
      if (toEn) {
        if (origTitle === null) origTitle = document.title;
        if (CJK_RE.test(document.title)) {
          document.title = engine.translateText(document.title);
        }
      } else if (origTitle !== null) {
        document.title = origTitle;
      }
      walkAndApply(document.body, toEn);
    } finally {
      isApplying = false;
    }
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver((mutations) => {
      if (isApplying || currentLang !== 'en' || !engine) return;
      if (!pendingRaf) {
        pendingRaf = true;
        Promise.resolve().then(() => {
          pendingRaf = false;
          if (currentLang === 'en' && engine) applyDocument(true);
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
    if (next !== 'en' && next !== 'zh') return;
    currentLang = next;
    if (next === 'en') {
      await ensureEngine();
      applyDocument(true);
      startObserver();
    } else {
      applyDocument(false);
    }
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'ai-ui-kb-lang' && (e.data.lang === 'en' || e.data.lang === 'zh')) {
      setLang(e.data.lang);
    }
  });

  let readyResolve = null;
  let readyPromise = new Promise((r) => { readyResolve = r; });

  function boot() {
    if (currentLang === 'en') {
      setLang('en').finally(() => readyResolve && readyResolve());
    } else {
      document.documentElement.setAttribute('data-lang', 'zh');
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
