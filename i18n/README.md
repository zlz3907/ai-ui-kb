# Adding a New Language to `ai-ui-kb`

The i18n architecture is driven by [`i18n/locales.json`](./locales.json). Adding a new language (e.g. `ja`, `ko`, `de`) requires **zero code changes** to `index.html`, `i18n/i18n.js`, `i18n/demo-i18n.js`, `bin/ai-ui-kb.mjs`, or `scripts/audit.mjs`.

## 1. Register the Locale

Add an entry to `locales` in [`i18n/locales.json`](./locales.json):

```json
{
  "code": "ja",
  "htmlLang": "ja",
  "shortLabel": "JA",
  "nativeName": "日本語",
  "dir": "ltr",
  "matchPrefixes": ["ja"],
  "isSource": false,
  "usesCjk": true
}
```

- `isSource`: `false` for all added target languages (`zh` is the source language).
- `usesCjk`: `true` if the target language natively uses CJK characters (e.g. `ja`, `zh-TW`), `false` otherwise (enables strict zero-CJK leak validation in `npm run audit` and Latin punctuation spacing cleanup).
- `dir`: `"ltr"` or `"rtl"`.

## 2. Add the 3 Translation Packs

1. **Workbench UI strings**: `i18n/<lang>.json`
   - Copy `i18n/en.json` and translate all keys (100% key parity with `i18n/zh.json` is enforced by `npm run audit`).
2. **213-Demo Catalog Metadata**: `i18n/registry.<lang>.json`
   - Copy `i18n/registry.en.json` and translate `scenarios`, `bestFor`, `avoidWhen`, `reusableParts`, `interactions` for every item ID.
   - Optionally add `"name"` per item, plus reserved top-level `"_categories"`, `"_layers"`, and `"_taxonomy"` maps to localize component titles, category tabs, and 5-dimension taxonomy labels.
3. **Demo Page Runtime Dictionaries**: `i18n/demos/*.<lang>.json`
   - Copy `i18n/demos/common.en.json` and the 14 category files (`<category>.en.json`) to `*.<lang>.json`.

## 3. Verify

Run the full automated audit:

```bash
npm run audit
```

It automatically picks up the new entry from `i18n/locales.json` and verifies JSON validity, key parity, 213-item metadata completeness, inline scripts, and Headless Chrome multi-viewport rendering (`?lang=<lang>`).
