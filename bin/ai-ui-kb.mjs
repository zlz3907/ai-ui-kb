#!/usr/bin/env node
/**
 * ai-ui-kb Zero-Dependency CLI (Node 18+)
 * Commands:
 *   ai-ui-kb taxonomy
 *   ai-ui-kb list [--industry <id>] [--audience <id>] [--platform <id>] [--density <id>] [--aesthetic <id>]
 *   ai-ui-kb recommend "<project requirements>" [--industry <id>] [--audience <id>] [--platform <id>] [--density <id>] [--stack vue3-tw4|react-tw|vanilla]
 *   ai-ui-kb init [--stack vue3-tw4|react-tw|vanilla] [--dir ./src/ai-ui-kb] [--no-cursor-rule]
 *   ai-ui-kb add <id-or-code...> [--dir ./src/ai-ui-kb] [--snippet] [--with-tokens] [--vue]
 *   ai-ui-kb prompt <id-or-code...> [--stack vue3-tw4|react-tw|vanilla]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RAW_BASE = 'https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/';

function readLocalOrNull(relPath) {
  const full = path.join(REPO_ROOT, relPath);
  if (fs.existsSync(full)) {
    return fs.readFileSync(full, 'utf8');
  }
  return null;
}

async function loadFile(relPath) {
  const local = readLocalOrNull(relPath);
  if (local !== null) return local;
  const res = await fetch(RAW_BASE + relPath);
  if (!res.ok) throw new Error(`Failed to fetch ${relPath}: HTTP ${res.status}`);
  return await res.text();
}

async function loadRegistry() {
  const raw = await loadFile('registry.json');
  return JSON.parse(raw);
}

async function loadJsonOrNull(relPath) {
  try {
    const raw = await loadFile(relPath);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getAllItems(registry) {
  const items = [];
  const compLayer = registry.architecture.find((x) => x.id === 'components');
  for (const cat of compLayer?.categories || []) {
    if (cat.status !== 'ready') continue;
    for (const item of cat.items || []) {
      items.push({ ...item, categoryId: cat.id, categoryLabel: cat.label });
    }
  }
  const tplLayer = registry.architecture.find((x) => x.id === 'templates');
  if (tplLayer?.status === 'ready') {
    for (const item of tplLayer.items || []) {
      items.push({ ...item, categoryId: 'templates', categoryLabel: '整页模板' });
    }
  }
  return items;
}

function resolveItem(items, query) {
  const q = query.trim().toLowerCase();
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return (
    items.find((it) => it.id.toLowerCase() === q) ||
    items.find((it) => String(it.num).toLowerCase() === q) ||
    items.find((it) => norm(it.num) === norm(q)) ||
    items.find((it) => it.id.toLowerCase().includes(q))
  );
}

function extractSnippet(html) {
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  const body = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  if (!body) throw new Error('Cannot export a snippet without a demo body');
  const inlineScripts = [...html.matchAll(/<script>\s*(\(function[\s\S]*?)<\/script>/gi)];

  const css = (styleMatch?.[1] || '')
    .replace(/\* \{ box-sizing: border-box; margin: 0; padding: 0; \}\s*/g, '')
    .replace(/html,\s*body\s*\{[\s\S]*?\}\s*/g, '')
    .replace(/(^|\n)\s*body\s*\{[\s\S]*?\}\s*/g, '\n')
    .replace(/html\.is-embed[\s\S]*?\}\s*/g, '')
    .replace(/html\.is-phone[\s\S]*?\}\s*/g, '')
    .replace(/\.hint\s*\{[\s\S]*?\}\s*/g, '')
    .trim();

  // Keep other roots and sibling controls, including dialogs bound by the demo script.
  const markup = body[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<main\b[^>]*\sclass="stage"[^>]*>([\s\S]*?)<\/main>/i, '$1')
    .replace(/<p class="hint">[\s\S]*?<\/p>/gi, '')
    .trim();
  const js = inlineScripts.map((m) => m[1].trim()).join('\n\n');

  return [
    '<!-- ai-ui-kb clean component snippet (html/body shell stripped) -->',
    `<style>\n${css}\n</style>`,
    markup,
    js ? `<script>\n${js}\n</script>` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function parseFlags(args) {
  const envLang = String(process.env.LC_ALL || process.env.LANG || '').toLowerCase();
  const flags = {
    dir: './src/ai-ui-kb',
    stack: 'vue3-tw4',
    lang: envLang.startsWith('zh') ? 'zh' : 'zh',
    industry: '',
    audience: '',
    platform: '',
    density: '',
    aesthetic: '',
    snippet: false,
    withTokens: false,
    vue: false,
    cursorRule: true,
  };
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--dir' && args[i + 1]) {
      flags.dir = args[++i];
    } else if (a === '--stack' && args[i + 1]) {
      flags.stack = args[++i];
    } else if (a === '--lang' && args[i + 1]) {
      flags.lang = args[++i].trim();
    } else if (a === '--industry' && args[i + 1]) {
      flags.industry = args[++i];
    } else if (a === '--audience' && args[i + 1]) {
      flags.audience = args[++i];
    } else if (a === '--platform' && args[i + 1]) {
      flags.platform = args[++i];
    } else if (a === '--density' && args[i + 1]) {
      flags.density = args[++i];
    } else if (a === '--aesthetic' && args[i + 1]) {
      flags.aesthetic = args[++i];
    } else if (a === '--snippet') {
      flags.snippet = true;
    } else if (a === '--with-tokens') {
      flags.withTokens = true;
    } else if (a === '--vue') {
      flags.vue = true;
    } else if (a === '--no-cursor-rule') {
      flags.cursorRule = false;
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function buildCursorRuleMdc(stack, relDir) {
  const stackHint =
    stack === 'vue3-tw4'
      ? 'Vue 3 (`<script setup lang="ts">`) + Tailwind CSS v4 (`@theme` mapped via `tailwind-theme.css`) + `composables.ts`'
      : stack === 'react-tw'
        ? 'React + TypeScript + Tailwind CSS + `--kb-*` CSS variables'
        : 'Zero-dependency Vanilla HTML/CSS3/JS + `--kb-*` CSS variables';

  return `---
description: Enforce ai-ui-kb visual consensus, W3C DTCG tokens, and 10 anti-slop guardrails across all UI work.
globs: ["**/*.vue", "**/*.tsx", "**/*.jsx", "**/*.html", "**/*.css"]
alwaysApply: true
---

# ai-ui-kb Visual & Interaction Consensus

- **Master AI Index**: ${RAW_BASE}llms.txt
- **Anti-Patterns (MANDATORY Don't List)**: ${RAW_BASE}guidelines/anti-patterns.md
- **Local Design Tokens**: \`${relDir}/tokens.css\`
- **Target Project Stack**: ${stackHint}

## Mandatory Rules
1. Always reuse \`--kb-*\` variables from \`tokens.css\` (W3C DTCG neutral 50–950, \`--kb-chart-1..6\`, typography scale, 4px spacing, concentric radii, z-index layers, spring easings).
2. Never generate generic purple-blue AI gradients, card-in-card shadow fatigue, or sci-fi glowing radar rings.
3. Enforce \`font-variant-numeric: tabular-nums\` on all KPIs, financial numbers, percentages, and table figures.
4. Enforce overflow & alignment guardrails: \`minmax(0, 1fr)\` on Grid tracks, \`min-width: 0\` on text flex children, \`white-space: nowrap; flex-shrink: 0\` on buttons/badges, and \`.kb-card-btn\` on multi-line \`<button>\` cards.
5. When the user references a short code (e.g. \`TPL-3\`, \`TPL-5\`, \`FX-2\`, \`OV-3\`), fetch the corresponding demo from \`llms.txt\` and translate it cleanly into ${stackHint}.
`;
}

function buildStackLabel(stack, lang = 'zh') {
  if (stack === 'vue3-tw4') return 'Vue 3 (<script setup lang="ts">) + Tailwind CSS v4';
  if (stack === 'react-tw') return 'React + TypeScript + Tailwind CSS';
  return lang === 'en' ? 'Zero-Dependency Vanilla HTML / CSS3 / JS' : '零依赖原生 HTML / CSS3 / JS';
}

function getCliVersion() {
  try {
    const raw = readLocalOrNull('package.json');
    if (raw) return JSON.parse(raw).version || '3.6.0';
  } catch { /* fallback */ }
  return '3.6.0';
}

function printHelp() {
  console.log(`
ai-ui-kb CLI v${getCliVersion()} (Zero-Dependency · Bilingual ZH/EN CLI · 8-Locale Workbench)

Usage:
  npx github:zlz3907/ai-ui-kb taxonomy [--lang zh|en]
  npx github:zlz3907/ai-ui-kb list [--industry <id>] [--audience <id>] [--platform <id>] [--density <id>] [--aesthetic <id>] [--lang zh|en]
  npx github:zlz3907/ai-ui-kb recommend "<requirements>" [--industry <id>] [--audience <id>] [--platform <id>] [--stack vue3-tw4|react-tw|vanilla] [--lang zh|en]
  npx github:zlz3907/ai-ui-kb init [--stack vue3-tw4|react-tw|vanilla] [--dir ./src/ai-ui-kb]
  npx github:zlz3907/ai-ui-kb add <id-or-code...> [--dir ./src/ai-ui-kb] [--snippet] [--with-tokens] [--vue]
  npx github:zlz3907/ai-ui-kb prompt <id-or-code...> [--stack vue3-tw4|react-tw|vanilla] [--lang zh|en]

Examples:
  npx github:zlz3907/ai-ui-kb taxonomy --lang en
  npx github:zlz3907/ai-ui-kb list --industry fintech --audience executive --lang en
  npx github:zlz3907/ai-ui-kb recommend "Enterprise ERP power grid + finance" --industry enterprise-erp --lang en
  npx github:zlz3907/ai-ui-kb init --stack vue3-tw4
  npx github:zlz3907/ai-ui-kb add TPL-15 DV-25 FM-23 FX-2 --snippet --with-tokens
`);
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  if (!cmd || cmd === '-h' || cmd === '--help') {
    printHelp();
    return;
  }

  const registry = await loadRegistry();
  const items = getAllItems(registry);

  const { positional, flags } = parseFlags(rest);
  const localesCfg = (await loadJsonOrNull('i18n/locales.json')) || {
    defaultLocale: 'zh',
    fallbackLocale: 'en',
    locales: [{ code: 'zh', isSource: true }, { code: 'en', isSource: false }]
  };
  const rawLang = flags.lang || localesCfg.defaultLocale || 'zh';
  const langMeta = (localesCfg.locales || []).find((l) => l.code.toLowerCase() === rawLang.toLowerCase());
  const lang = langMeta ? langMeta.code : rawLang;
  const isSource = langMeta ? Boolean(langMeta.isSource) : lang === (localesCfg.defaultLocale || 'zh');
  const en = !isSource;
  const langRegDict = !isSource ? await loadJsonOrNull(`i18n/registry.${lang}.json`) : null;
  const itemLocTitle = (it) => (isSource ? it.name : (langRegDict?.[it.id]?.name || it.en || it.name));
  const itemLocBestFor = (it) => (isSource ? (it.bestFor || '') : (langRegDict?.[it.id]?.bestFor || it.bestForEn || ''));
  const itemLocAvoidWhen = (it) => (isSource ? (it.avoidWhen || '') : (langRegDict?.[it.id]?.avoidWhen || it.avoidWhenEn || ''));
  const itemLocReusable = (it) => (isSource ? (it.reusableParts || []) : (langRegDict?.[it.id]?.reusableParts || it.reusablePartsEn || []));
  const taxLocLabel = (group, opt) => (isSource ? opt.label : (langRegDict?._taxonomy?.[group]?.[opt.id] || opt.en || opt.label));

  if (cmd === 'taxonomy') {
    const tax = registry.taxonomy || {};
    console.log(`\nai-ui-kb v${registry.schemaVersion} — 5-Dimension Selection Taxonomy:\n`);
    for (const [group, list] of Object.entries(tax)) {
      console.log(`  [${group}]`);
      for (const opt of list) {
        const lbl = taxLocLabel(group, opt);
        console.log(`    • ${opt.id.padEnd(20)} ${lbl.padEnd(22)} ${en ? '' : opt.desc}`);
      }
      console.log('');
    }
    return;
  }

  const filterByTaxonomy = (arr) => arr.filter((it) => {
    if (flags.industry && !(it.industries || []).includes(flags.industry)) return false;
    if (flags.audience && !(it.audiences || []).includes(flags.audience)) return false;
    if (flags.platform && !(it.platforms || []).includes(flags.platform)) return false;
    if (flags.density && it.density !== flags.density) return false;
    if (flags.aesthetic && it.aesthetic !== flags.aesthetic) return false;
    return true;
  });

  if (cmd === 'list') {
    const filtered = filterByTaxonomy(items);
    const grouped = new Map();
    for (const it of filtered) {
      if (!grouped.has(it.categoryLabel)) grouped.set(it.categoryLabel, []);
      grouped.get(it.categoryLabel).push(it);
    }
    console.log(`\nai-ui-kb v${registry.schemaVersion} — ${filtered.length} / ${items.length} matching components & templates:\n`);
    for (const [label, list] of grouped) {
      console.log(`  [${label}]`);
      for (const it of list) {
        const vueTag = it.adapters?.vue3 ? ' (Vue 3 SFC)' : '';
        const ind = (it.industries || []).slice(0, 2).join(',');
        const title = itemLocTitle(it);
        console.log(`    • ${String(it.num).padEnd(6)} ${it.id.padEnd(36)} ${title}${vueTag}  [${ind}]`);
      }
      console.log('');
    }
    return;
  }

  if (cmd === 'recommend') {
    const reqText = positional.join(' ').trim();
    const hasFacetFlags = Boolean(flags.industry || flags.audience || flags.platform || flags.density || flags.aesthetic);
    if (!reqText && !hasFacetFlags) {
      console.error('Error: pass a project description or taxonomy flags, e.g. recommend "企微 AI 协同" --industry fintech');
      process.exit(1);
    }
    const qLower = reqText.toLowerCase();
    const tokens = qLower.split(/[\s,，、+/|]+/).filter((t) => t.length >= 2);
    const pool = hasFacetFlags ? filterByTaxonomy(items) : items;
    const activePool = pool.length ? pool : items;
    const scored = activePool.map((it) => {
      const ld = langRegDict?.[it.id];
      const hay = [
        it.name, it.en, it.aesthetic || '', it.bestFor || '', it.avoidWhen || '',
        it.bestForEn || '', it.avoidWhenEn || '',
        ...(it.industries || []), ...(it.audiences || []), ...(it.platforms || []), it.density || '',
        ...(it.scenarios || []), ...(it.interactions || []), ...(it.reusableParts || []),
        ...(it.scenariosEn || []), ...(it.interactionsEn || []), ...(it.reusablePartsEn || []),
        ...(ld ? [ld.name || '', ld.bestFor || '', ld.avoidWhen || '', ...(ld.scenarios || []), ...(ld.interactions || []), ...(ld.reusableParts || [])] : [])
      ].join(' ').toLowerCase();
      let score = hasFacetFlags ? 4 : 0;
      for (const tk of tokens) {
        if (hay.includes(tk)) score += 3;
      }
      if (it.categoryId === 'templates' && score > 0) score += 2;
      // Bonus for explicit domain keywords ([keywords, idPrefixes, optionalWeight])
      const pairs = [
        [['bi', '看板', '驾驶舱', '营收', '资金', '财务', 'ceo', 'cfo', '财资', '账单', '发票', '区域', 'okr'], ['tpl-01', 'tpl-03', 'tpl-04', 'tpl-06', 'tpl-10', 'tpl-13', 'dv-07', 'dv-09', 'dv-17', 'dv-30', 'cm-15', 'cd-17', 'fm-05']],
        [['工业', '硬件', 'gpu', '算力', '运维', '工厂', 'iot', '监控', 'sla', '故障', '告警', 'grafana', '音频', '波形', '值班', '状态页', '错误预算', 'slo'], ['tpl-02', 'tpl-07', 'tpl-09', 'tpl-12', 'dv-03', 'dv-01', 'dv-14', 'dv-20', 'dv-24', 'dv-31', 'ct-02', 'ct-15', 'nv-11', 'st-15', 'cl-14', 'cd-18']],
        [['erp', '进销存', '单据', '凭证', '台账', '审批', '采购', '库存', '物料', '科目', '套打', '打印预览', '批量导入', '主从', '账套', 'devexpress', '分组', '汇总', '合并', '树', '筛选器', '列设置', '固定列', '多页签', 'mdi', '登录', '启动动画', '冷启', '闪屏', '消息中心', '通知中心', '托盘', 'splash', 'login', 'inbox', 'notification'], ['tpl-22', 'tpl-15', 'tpl-18', 'st-19', 'fx-22', 'ov-21', 'fm-27', 'dv-25', 'dv-26', 'dv-05', 'fm-23', 'fm-05', 'ov-19', 'ov-20', 'ov-04', 'nv-04', 'nv-13', 'st-06', 'st-05'], 8],
        [['crm', '商机', '研发', '迭代', '知识库', 'wiki', '工作空间', '视图切换', '通知偏好'], ['tpl-05', 'tpl-08', 'tpl-11', 'nv-17', 'st-14']],
        [['企微', '企业微信', '手机', 'h5', '移动', '相册', '拍照', '上传', '打卡', '考勤', '外勤', '物流', '骑手', '报销', '票据', 'ocr', '分账', 'aa'], ['ai-04', 'dv-03', 'nv-01', 'nv-12', 'ov-01', 'ov-03', 'mb-']],
        [['ai', '智能', 'agent', '对话', '思考', '模型', '提示词', '评测', 'diff', 'rag', '切片', '向量', 'raycast', '脱敏', '护栏', 'pii'], ['tpl-14', 'tpl-16', 'ai-01', 'ai-02', 'ai-04', 'ai-05', 'ai-06', 'ai-07', 'ai-09', 'ai-13', 'ai-14', 'ai-15', 'ai-20', 'ai-21', 'fx-05']],
        [['表单', 'input', 'radio', 'checkbox', '上传', '日期', '日历', '筛选', '标签', '签名', 'cron', '预约', '快捷键', '录制', '白名单', 'cidr'], ['fm-01', 'fm-02', 'fm-03', 'fm-04', 'fm-05', 'fm-06', 'fm-10', 'fm-12', 'fm-13', 'fm-15', 'fm-25', 'fm-26']],
        [['按钮', '确认', '菜单', '弹窗', '快捷键', '通知', '抽屉', '全局搜索', '聚光灯', 'spotlight', '批量导出', '导出进度', '外观', '密度', '圆角', '主题面板', '分享弹窗', '链接权限', '画布缩放', '工具栏', 'cookie', '隐私弹窗', '同比', '环比'], ['ct-01', 'ct-02', 'ct-03', 'ct-08', 'ct-13', 'ct-15', 'ct-16', 'ct-17', 'ct-18', 'ov-04', 'ov-05', 'ov-07', 'ov-08', 'ov-15', 'ov-16', 'ov-17', 'ov-18']],
        [['登录', '权限', 'rbac', '密钥', 'webhook', '审计', '配额', '计费', '空态', '骨架屏', '通知矩阵', '订阅偏好', '会话', '设备', 'statuspage', '服务状态', '安全', '合规', 'sso', 'scim', 'mfa', 'soc2', 'iam', '灰度', '功能开关', 'feature flag', '数据留存', '隐私合规', '初始化引导'], ['st-01', 'st-03', 'st-04', 'st-05', 'st-06', 'st-07', 'st-08', 'st-09', 'st-14', 'st-15', 'st-16', 'st-17', 'st-18', 'nv-18', 'tpl-19']],
        [['编辑器', '代码', 'markdown', 'json', 'sql', '流程', '公式', '批注', 'rest', 'api', '调试', 'playground', 'invoice', 'env', '环境变量', '密钥', 'cron', '定时', '表达式', 'webhook签名', '签名校验', 'graphql', '开发者', 'api 平台', 'api门户', '限流', '开放平台'], ['ed-', 'cm-15', 'tpl-21']],
        [['电商', '支付', '订阅', '发票', '结算', '钱包', '价格', '席位', 'invoice', 'billing', '报价单', '签署', '充值', '算力点数', '自动续充', '席位增购', '增值模块'], ['cm-']],
        [['协作', '看板', '日历', '聊天', 'okr', '投票', '工单', '文件', '版本历史', '快照', 'diff', '值班', '排班', 'on-call', '客服', '收件箱', 'sla', '更新日志', 'changelog', '发布说明', '会议投票', '时间投票', '招聘', '候选人', '面试', 'ats', 'offer', 'hr', '上线门禁', '就绪度', '签核清单', '代码评审', 'pr', '合并门禁'], ['cl-', 'cd-17', 'tpl-17', 'tpl-20']]
      ];
      for (const [kws, ids, weight = 5] of pairs) {
        if (kws.some((k) => qLower.includes(k)) && ids.some((prefix) => it.id.startsWith(prefix))) {
          score += weight;
        }
      }
      if ((qLower.includes('桌面') || qLower.includes('desktop')) && qLower.includes('erp')) {
        if ((it.platforms || []).includes('desktop') && (it.industries || []).includes('enterprise-erp')) {
          score += 3;
        }
      }
      return { it, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const picked = scored.filter((s) => s.score > 0).slice(0, 8).map((s) => s.it);
    const finalKit = picked.length ? picked : [resolveItem(items, 'TPL-4'), resolveItem(items, 'DV-4'), resolveItem(items, 'FM-5'), resolveItem(items, 'FM-2'), resolveItem(items, 'FX-2'), resolveItem(items, 'OV-3')].filter(Boolean);

    const facetDesc = [
      flags.industry ? `${en ? 'industry' : '行业'}=${flags.industry}` : '',
      flags.audience ? `${en ? 'audience' : '受众'}=${flags.audience}` : '',
      flags.platform ? `${en ? 'platform' : '终端'}=${flags.platform}` : '',
      flags.density ? `${en ? 'density' : '密度'}=${flags.density}` : '',
      flags.aesthetic ? `${en ? 'aesthetic' : '流派'}=${flags.aesthetic}` : ''
    ].filter(Boolean).join(' · ');
    console.log(en
      ? `\n✦ ai-ui-kb Tailored Project UI-Kit Proposal (${[reqText ? `Query: "${reqText}"` : '', facetDesc].filter(Boolean).join(' | ')})\n`
      : `\n✦ ai-ui-kb 项目专属组件库选型建议（${[reqText ? `需求：「${reqText}」` : '', facetDesc].filter(Boolean).join(' | ')}）\n`);
    for (const it of finalKit) {
      const tags = `${(it.industries || []).join('/')} · ${(it.audiences || []).join('/')} · ${(it.platforms || []).join('/')}`;
      const title = itemLocTitle(it);
      console.log(`  [${String(it.num).padEnd(6)}] ${title} (${it.aesthetic || 'linear-minimal'} | ${it.density || 'medium'})`);
      console.log(`           ${en ? 'Tags: ' : '标签：'}${tags}`);
      const bestFor = itemLocBestFor(it);
      const avoidWhen = itemLocAvoidWhen(it);
      const reusable = itemLocReusable(it);
      if (en) {
        if (bestFor) console.log(`           Best for: ${bestFor}`);
        if (avoidWhen) console.log(`           Avoid when: ${avoidWhen}`);
        if (reusable.length) console.log(`           Reusable: ${reusable.join(' · ')}`);
      } else {
        if (bestFor) console.log(`           适用：${bestFor}`);
        if (avoidWhen) console.log(`           慎用：${avoidWhen}`);
        if (reusable.length) console.log(`           可拆模块：${reusable.join(' · ')}`);
      }
    }
    const codes = finalKit.map((x) => x.num).join(' ');
    if (en) {
      console.log('\nRecommended Ecosystem Engines (see guidelines/ecosystem-standards.md):');
      console.log('  • Icons: Tabler Icons (ERP/Ops) · Lucide (Linear/Fintech) · Phosphor (Bento/AI)');
      console.log('  • Tables & Primitives: TanStack Table v8 / vxe-table v4 / AG Grid Enterprise + Reka UI / Radix + Zod');
      console.log('\nBootstrap Commands:');
    } else {
      console.log('\n推荐配套生态（见 guidelines/ecosystem-standards.md）：');
      console.log('  • 图标库：Tabler Icons（ERP/运维/工业）或 Lucide（金融/极简）或 Phosphor（Bento/AI）');
      console.log('  • 表格/弹层逻辑内核：TanStack Table v8 / vxe-table v4 / AG Grid + Reka UI / Radix + Zod');
      console.log('\n一键落地命令：');
    }
    console.log(`  npx github:zlz3907/ai-ui-kb init --stack ${flags.stack}`);
    console.log(`  npx github:zlz3907/ai-ui-kb add ${codes} --snippet --with-tokens${flags.stack === 'vue3-tw4' ? ' --vue' : ''}\n`);
    return;
  }

  if (cmd === 'init') {
    const outDir = path.resolve(process.cwd(), flags.dir);
    fs.mkdirSync(outDir, { recursive: true });

    const writeRel = async (srcRel, destName = path.basename(srcRel)) => {
      const content = await loadFile(srcRel);
      const dest = path.join(outDir, destName);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, content, 'utf8');
      console.log(`✓ Installed ${path.relative(process.cwd(), dest)}`);
    };

    await writeRel('tokens/tokens.css');
    await writeRel('tokens/design-tokens.json');
    await writeRel('tokens/design-tokens.resolver.json');
    await writeRel('tokens/themes/light.tokens.json', 'themes/light.tokens.json');
    await writeRel('tokens/themes/dark.tokens.json', 'themes/dark.tokens.json');

    if (flags.stack === 'vue3-tw4' || flags.stack === 'react-tw') {
      await writeRel('adapters/tailwind/tailwind-theme.css');
    }
    if (flags.stack === 'vue3-tw4') {
      await writeRel('adapters/headless/interactions.js');
      await writeRel('adapters/headless/interactions.d.ts');
      await writeRel('adapters/vue3/composables.ts');
    }

    if (flags.cursorRule) {
      const ruleDir = path.resolve(process.cwd(), '.cursor/rules');
      fs.mkdirSync(ruleDir, { recursive: true });
      const rulePath = path.join(ruleDir, 'ai-ui-kb.mdc');
      const relDir = './' + path.relative(process.cwd(), outDir).replace(/\\/g, '/');
      fs.writeFileSync(rulePath, buildCursorRuleMdc(flags.stack, relDir), 'utf8');
      console.log(`✓ Installed ${path.relative(process.cwd(), rulePath)} (AI auto-consensus rule)`);
    }

    console.log('\nNext step — import in your global CSS entry (e.g. src/main.css):');
    const relCss = './' + path.relative(process.cwd(), outDir).replace(/\\/g, '/');
    console.log(`  @import "${relCss}/tokens.css";`);
    if (flags.stack === 'vue3-tw4' || flags.stack === 'react-tw') {
      console.log(`  @import "${relCss}/tailwind-theme.css";`);
    }
    console.log('');
    return;
  }

  if (!positional.length) {
    console.error('Error: please specify at least one component id or short code (e.g. TPL-3 FX-2). Run `list` to see all.');
    process.exit(1);
  }

  const targets = [];
  for (const q of positional) {
    const hit = resolveItem(items, q);
    if (!hit) {
      console.error(`Error: component "${q}" not found. Run \`list\` to see available ids & codes.`);
      process.exit(1);
    }
    if (!targets.some((t) => t.id === hit.id)) targets.push(hit);
  }

  if (cmd === 'prompt') {
    if (en) {
      const refs = targets
        .map((t, i) => `${i + 1}. [${t.num}] ${itemLocTitle(t)}: ${RAW_BASE}${t.file}`)
        .join('\n');
      console.log(
        `Please read the ai-ui-kb Visual Knowledge Base index and guardrails first:\n` +
        `- Master Index: ${RAW_BASE}llms.txt\n` +
        `- W3C DTCG Tokens: ${RAW_BASE}tokens/tokens.css\n` +
        `- 10 Anti-Patterns: ${RAW_BASE}guidelines/anti-patterns.md\n\n` +
        `Benchmarks to compose and adapt:\n${refs}\n\n` +
        `Preserve their visual craftsmanship, dual Light/Dark tokens (--kb-*), and tactile micro-interactions, translating them cleanly into my [${buildStackLabel(flags.stack, 'en')}] project.`
      );
      return;
    }
    const refs = targets
      .map((t, i) => `${i + 1}. [${t.num}] ${t.name}：${RAW_BASE}${t.file}`)
      .join('\n');
    console.log(
      `请先阅读 ai-ui-kb 视觉知识库索引与反面教材红线：\n` +
      `- 总索引：${RAW_BASE}llms.txt\n` +
      `- W3C DTCG 变量：${RAW_BASE}tokens/tokens.css\n` +
      `- 10 大反面教材：${RAW_BASE}guidelines/anti-patterns.md\n\n` +
      `本次需要组合复用的基准范本如下：\n${refs}\n\n` +
      `请严格按上述范本的视觉材质、布局张力与微交互质感，无损转译并落地到当前项目的【${buildStackLabel(flags.stack, 'zh')}】工程中（自动剥离 demo 壳子、复用 --kb-* 变量、对接我的真实业务数据）。`
    );
    return;
  }

  if (cmd === 'add') {
    const outDir = path.resolve(process.cwd(), flags.dir);
    fs.mkdirSync(outDir, { recursive: true });

    for (const target of targets) {
      const html = await loadFile(target.file);
      const outName = flags.snippet ? `${target.id}.snippet.html` : path.basename(target.file);
      const outFile = path.join(outDir, outName);
      fs.writeFileSync(outFile, flags.snippet ? extractSnippet(html) : html, 'utf8');
      console.log(`✓ Added [${target.num}] ${path.relative(process.cwd(), outFile)}`);

      if (flags.vue && target.adapters?.vue3) {
        const vueSfc = await loadFile(target.adapters.vue3);
        const sfcOut = path.join(outDir, path.basename(target.adapters.vue3));
        fs.writeFileSync(sfcOut, vueSfc, 'utf8');
        console.log(`✓ Added ${path.relative(process.cwd(), sfcOut)}`);
      }
    }

    if (flags.withTokens) {
      const tokensCss = await loadFile('tokens/tokens.css');
      const tokenOut = path.join(outDir, 'tokens.css');
      fs.writeFileSync(tokenOut, tokensCss, 'utf8');
      console.log(`✓ Added ${path.relative(process.cwd(), tokenOut)}`);
    }

    if (flags.vue) {
      const headlessJs = await loadFile('adapters/headless/interactions.js');
      const composablesTs = await loadFile('adapters/vue3/composables.ts');
      fs.writeFileSync(path.join(outDir, 'interactions.js'), headlessJs, 'utf8');
      fs.writeFileSync(path.join(outDir, 'composables.ts'), composablesTs, 'utf8');
      console.log(`✓ Added Vue 3 + Headless helpers in ${flags.dir}`);
    }
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
