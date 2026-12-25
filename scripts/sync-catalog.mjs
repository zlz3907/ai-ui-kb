#!/usr/bin/env node
/**
 * Harvests AI_UI_KB_META blocks from all HTML files in components/ and templates/,
 * merges with existing registry.json entries, sorts cleanly by filename,
 * updates registry.json (v3.0.0), and regenerates llms.txt with zero broken links.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RAW_BASE = 'https://raw.githubusercontent.com/zlz3907/ai-ui-kb/main/';
const PKG_VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const MINOR_VER = PKG_VERSION.split('.').slice(0, 2).join('.');

const CATEGORY_DEFS = [
  { id: 'h5-cards',      prefix: 'CD', dir: 'components/h5-cards',      label: '流行风格卡片',     en: 'H5 Cards',                guidePath: 'components/h5-cards/README.md' },
  { id: 'motion-fx',     prefix: 'FX', dir: 'components/motion-fx',     label: '潮流微交互与动效', en: 'Trending Motion & FX',    guidePath: 'components/motion-fx/README.md' },
  { id: 'h5-forms',      prefix: 'FM', dir: 'components/h5-forms',      label: '表单与日期输入',   en: 'Forms & Date Pickers',    guidePath: 'components/h5-forms/README.md' },
  { id: 'data-viz',      prefix: 'DV', dir: 'components/data-viz',      label: '表格与数据可视化', en: 'Tables & Data-Viz',       guidePath: 'components/data-viz/README.md' },
  { id: 'h5-controls',   prefix: 'CT', dir: 'components/h5-controls',   label: '动效按钮与微控件', en: 'Buttons & Controls',      guidePath: 'components/h5-controls/README.md' },
  { id: 'h5-ai',         prefix: 'AI', dir: 'components/h5-ai',         label: 'AI 专属组件',      en: 'AI-Native UI',            guidePath: 'components/h5-ai/README.md' },
  { id: 'h5-overlays',   prefix: 'OV', dir: 'components/h5-overlays',   label: '手势弹层与反馈',   en: 'Overlays & Feedback',     guidePath: 'components/h5-overlays/README.md' },
  { id: 'h5-navigation', prefix: 'NV', dir: 'components/h5-navigation', label: '导航与布局容器',   en: 'Navigation & Layout',     guidePath: 'components/h5-navigation/README.md' },
  { id: 'h5-states',     prefix: 'ST', dir: 'components/h5-states',     label: '系统态与管理原语', en: 'States, Auth & Admin',    guidePath: 'components/h5-states/README.md' },
  { id: 'h5-editors',    prefix: 'ED', dir: 'components/h5-editors',    label: '编辑器与代码画布', en: 'Editors & Code Canvas',   guidePath: 'components/h5-editors/README.md' },
  { id: 'h5-commerce',   prefix: 'CM', dir: 'components/h5-commerce',   label: '计费交易与财资',   en: 'Commerce & Billing',      guidePath: 'components/h5-commerce/README.md' },
  { id: 'h5-collab',     prefix: 'CL', dir: 'components/h5-collab',     label: '协同办公与看板',   en: 'Collab & Workflows',      guidePath: 'components/h5-collab/README.md' },
  { id: 'h5-mobile',     prefix: 'MB', dir: 'components/h5-mobile',     label: '移动 H5 原生手势', en: 'Mobile H5 Native',        guidePath: 'components/h5-mobile/README.md' },
];

// Canonical 5-Dimension Selection Taxonomy
const TAXONOMY = {
  industries: [
    { id: 'fintech',        label: '金融与财资',   en: 'Fintech & Treasury',     desc: '投行终端、司库对账、多币种结算、金融合规与实名认证' },
    { id: 'enterprise-erp', label: '企业管理/ERP', en: 'Enterprise & ERP',       desc: '项目台账、预算审批、RBAC 权限审计、大客 CRM 商机' },
    { id: 'ai-devtools',    label: 'AI 与研发工具', en: 'AI & Developer Tools',  desc: '大模型交互、Agent 编排、代码/SQL/正则/日志/CI 发布' },
    { id: 'industrial-ops', label: '工业与运维监控', en: 'Industrial & SRE Ops', desc: 'GPU 算力集群、IoT 精密仪器、SLA 战情室与指标可观测' },
    { id: 'commerce',       label: '电商与订阅计费', en: 'Commerce & Billing',   desc: 'SaaS 席位报价、收银台、电子发票、履约物流与优惠核销' },
    { id: 'collab-saas',    label: '协同办公/知识库', en: 'Collab & Knowledge',  desc: '敏捷看板、周排班、OKR 对齐、Wiki 文档与异步站会' },
    { id: 'consumer-media', label: 'C 端消费与营销', en: 'Consumer & Marketing', desc: '会员权益卡、品牌落地页、音视频氛围、故事流与票券' },
    { id: 'universal',      label: '跨行业通用原语', en: 'Cross-Industry Core',  desc: '任意业务通用的高质感表单、按钮、弹层、导航与系统态' },
  ],
  audiences: [
    { id: 'executive', label: '高管决策者', en: 'Executives (CEO/CFO)',   desc: '关注核心指标、利润沙盘、现金流与全局健康度' },
    { id: 'operator',  label: '业务/运营/财务', en: 'Business & Finance Ops', desc: '高频处理台账、对账、计费、转化漏斗与审批工单' },
    { id: 'developer', label: '研发与运维', en: 'Engineers & SRE / Data', desc: '偏好键盘流、高密度代码/日志/指标与精准参数调节' },
    { id: 'employee',  label: '企业内部员工', en: 'Internal Staff / WeCom', desc: '企微/钉钉日常协同、打卡、审批、文档与移动端提单' },
    { id: 'consumer',  label: 'C 端消费者', en: 'End Consumers',          desc: '注重直觉触控、流畅动效、购物体感与氛围视觉' },
  ],
  platforms: [
    { id: 'desktop',   label: '桌面 Web',   en: 'Desktop Web',         desc: '中后台、工作台、复杂表单、多栏编辑器与数据表' },
    { id: 'mobile-h5', label: '移动 H5',    en: 'Mobile H5 / MiniApp', desc: '手机端触控优先、安全区适配、单手操作手势' },
    { id: 'wecom',     label: '企微/钉钉',  en: 'WeCom / DingTalk',    desc: '企业微信移动端 H5 与 PC 侧边栏审批/协同/巡检' },
    { id: 'cockpit',   label: '大屏/驾驶舱', en: 'Executive Cockpit',  desc: '管理驾驶舱、金融盯盘终端、工业中控与 SLA 战情室' },
  ],
  density: [
    { id: 'high',      label: '高密度效率型', en: 'High Density',      desc: '台账表格、财务对账、IDE 代码、监控日志等高信息量视图' },
    { id: 'medium',    label: '均衡产品型',   en: 'Balanced Product',  desc: '现代 SaaS、表单输入、协同看板、移动端标准业务流' },
    { id: 'editorial', label: '留白高定展示', en: 'Editorial & Airy',  desc: '瑞士年报、Bento 展板、品牌卡片、动效与营销首屏' },
  ],
  aesthetics: [
    { id: 'linear-minimal',    label: 'Linear / Vercel 极简', en: 'Linear Minimal',    desc: '1px 细线、中性灰白/深碳、工程克制与键盘优先' },
    { id: 'stripe-fintech',    label: 'Stripe / Mercury 金融', en: 'Stripe Fintech',   desc: '柔和蓝灰底、高信任感排印、清晰金额与账单层次' },
    { id: 'swiss-editorial',   label: '瑞士印刷 / 社论',      en: 'Swiss Editorial',   desc: '暖纸米白、衬线×等宽字体、强网格与出版级留白' },
    { id: 'fey-dark-terminal', label: 'Fey / Raycast 暗夜终端', en: 'Fey Dark Terminal', desc: '纯黑 OLED 基底、精密等宽指标与微弱聚光边界' },
    { id: 'braun-industrial',  label: '博朗 × TE 德系工业',   en: 'Braun Industrial',  desc: '银铝/哑光黑机壳、物理旋钮、LED 点阵与安全橙刻度' },
    { id: 'apple-bento',       label: '苹果 Bento / HIG',     en: 'Apple Bento',       desc: '大圆角同心网格、弹簧阻尼物理感与原生触控亲和' },
    { id: 'spatial-glass',     label: '空间毛玻璃',           en: 'Spatial Glass',     desc: '通透半透明折射、微光边界与多层景深沉浸氛围' },
    { id: 'expressive-craft',  label: '实体工艺 / 新粗野',    en: 'Expressive Craft',  desc: '黑金金属、陶瓷浮雕、锯齿票券、强对比个性表达' },
  ],
};

function normalizeAesthetic(raw, item, catId) {
  const s = String(raw || '').toLowerCase();
  if (item.id === '01-glassmorphism-immersive' || s.includes('glass') || s.includes('spatial')) return 'spatial-glass';
  if (s.includes('swiss') || s.includes('editorial') || s.includes('paper') || s.includes('attio') || s.includes('notion')) return 'swiss-editorial';
  if (s.includes('braun') || s.includes('dieter') || s.includes('industrial') || s.includes('hardware') || s.includes('acoustic')) return 'braun-industrial';
  if (s.includes('fey') || s.includes('telemetry') || s.includes('terminal') || s.includes('raycast') || s.includes('grafana') || s.includes('beam') || s.includes('dark-fintech') || s.includes('dark-linear') || s.includes('obsidian-linear') || item.themeSupport === 'dark-only') {
    if (item.id === '06-obsidian-gold-vip') return 'expressive-craft';
    return 'fey-dark-terminal';
  }
  if (s.includes('stripe') || s.includes('mercury') || s.includes('fintech') || s.includes('ramp') || s.includes('commerce') || s.includes('metered') || s.includes('ledger')) return 'stripe-fintech';
  if (s.includes('apple') || s.includes('bento') || s.includes('hig') || s.includes('mobile') || s.includes('logistics') || s.includes('vault')) return 'apple-bento';
  if (s.includes('brutal') || s.includes('ceramic') || s.includes('skeuomorphic') || s.includes('luxury')) return 'expressive-craft';
  if (catId === 'h5-mobile') return 'apple-bento';
  if (catId === 'h5-commerce') return 'stripe-fintech';
  return 'linear-minimal';
}

const EXPLICIT_TAGS = {
  // 14 Flagship Templates
  'tpl-01-fey-financial-cockpit':      { industries: ['fintech'], audiences: ['executive', 'operator'], platforms: ['desktop', 'cockpit'], density: 'high', aesthetic: 'fey-dark-terminal' },
  'tpl-02-industrial-telemetry-cockpit': { industries: ['industrial-ops'], audiences: ['developer', 'executive'], platforms: ['desktop', 'cockpit'], density: 'high', aesthetic: 'braun-industrial' },
  'tpl-03-swiss-editorial-bi-sandbox': { industries: ['fintech', 'enterprise-erp'], audiences: ['executive', 'operator'], platforms: ['desktop', 'cockpit'], density: 'editorial', aesthetic: 'swiss-editorial' },
  'tpl-04-spatial-bento-cockpit':      { industries: ['enterprise-erp', 'collab-saas'], audiences: ['executive', 'employee'], platforms: ['desktop', 'mobile-h5', 'cockpit'], density: 'editorial', aesthetic: 'apple-bento' },
  'tpl-05-linear-sprint-workspace':    { industries: ['ai-devtools', 'collab-saas'], audiences: ['developer', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-06-stripe-revenue-billing-hub': { industries: ['fintech', 'commerce'], audiences: ['executive', 'operator'], platforms: ['desktop'], density: 'high', aesthetic: 'stripe-fintech' },
  'tpl-07-vercel-deploy-observability': { industries: ['ai-devtools', 'industrial-ops'], audiences: ['developer'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-08-attio-crm-deal-pipeline':    { industries: ['enterprise-erp', 'commerce'], audiences: ['operator', 'executive'], platforms: ['desktop'], density: 'medium', aesthetic: 'swiss-editorial' },
  'tpl-09-warroom-sla-incident-cockpit': { industries: ['industrial-ops', 'ai-devtools'], audiences: ['developer', 'executive'], platforms: ['desktop', 'cockpit'], density: 'high', aesthetic: 'fey-dark-terminal' },
  'tpl-10-mercury-treasury-accounts':  { industries: ['fintech', 'enterprise-erp'], audiences: ['executive', 'operator'], platforms: ['desktop'], density: 'high', aesthetic: 'stripe-fintech' },
  'tpl-11-notion-knowledge-wiki':      { industries: ['collab-saas', 'enterprise-erp'], audiences: ['employee', 'developer'], platforms: ['desktop'], density: 'editorial', aesthetic: 'swiss-editorial' },
  'tpl-12-grafana-metrics-explorer':   { industries: ['industrial-ops', 'ai-devtools'], audiences: ['developer'], platforms: ['desktop', 'cockpit'], density: 'high', aesthetic: 'fey-dark-terminal' },
  'tpl-13-posthog-product-analytics':  { industries: ['commerce', 'collab-saas'], audiences: ['operator', 'executive'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-14-raycast-ai-command-hub':     { industries: ['ai-devtools', 'collab-saas'], audiences: ['developer', 'employee'], platforms: ['desktop'], density: 'medium', aesthetic: 'fey-dark-terminal' },
  'tpl-15-erp-power-grid-workbench':   { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-16-ai-agent-ops-eval-console':  { industries: ['ai-devtools', 'enterprise-erp', 'industrial-ops'], audiences: ['developer', 'operator', 'executive'], platforms: ['desktop', 'cockpit'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-17-customer-support-sla-inbox': { industries: ['collab-saas', 'enterprise-erp', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'tpl-18-enterprise-procurement-approval-hub': { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['executive', 'operator', 'employee'], platforms: ['desktop', 'wecom'], density: 'high', aesthetic: 'stripe-fintech' },
  'tpl-22-desktop-erp-mdi-workspace':  { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee', 'executive'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'st-19-desktop-erp-auth-workspace-login': { industries: ['enterprise-erp', 'fintech', 'universal'], audiences: ['operator', 'employee', 'executive'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'fx-22-desktop-app-launch-splash':   { industries: ['enterprise-erp', 'ai-devtools', 'universal'], audiences: ['operator', 'employee', 'developer'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'ov-21-desktop-erp-inbox-toast-center': { industries: ['enterprise-erp', 'collab-saas', 'universal'], audiences: ['operator', 'employee', 'executive'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'fm-27-erp-voucher-master-detail-form': { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'ov-16-import-export-progress-modal': { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'ov-19-erp-bulk-import-validation-modal': { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'ov-20-erp-print-preview-layout-modal': { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'nv-04-collapsible-sidebar':         { industries: ['enterprise-erp', 'ai-devtools', 'universal'], audiences: ['operator', 'developer', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'nv-07-resizable-split-pane':        { industries: ['enterprise-erp', 'ai-devtools', 'universal'], audiences: ['operator', 'developer'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'nv-13-multi-tab-workspace-bar':     { industries: ['enterprise-erp', 'fintech', 'universal'], audiences: ['operator', 'employee', 'developer'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'dv-25-power-grid-group-summary':    { industries: ['enterprise-erp', 'fintech', 'commerce'], audiences: ['operator', 'executive'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'dv-26-compact-account-category-tree': { industries: ['enterprise-erp', 'fintech'], audiences: ['operator', 'employee'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },
  'dv-27-server-fleet-monitor-cards':  { industries: ['industrial-ops', 'ai-devtools', 'enterprise-erp'], audiences: ['developer', 'operator'], platforms: ['desktop', 'cockpit', 'mobile-h5'], density: 'high', aesthetic: 'linear-minimal' },
  'fm-23-tree-filter-editor-builder':  { industries: ['enterprise-erp', 'ai-devtools', 'fintech'], audiences: ['operator', 'developer'], platforms: ['desktop'], density: 'high', aesthetic: 'linear-minimal' },

  // Signature cards (01..07)
  '01-glassmorphism-immersive':        { industries: ['consumer-media'], audiences: ['consumer'], platforms: ['mobile-h5', 'desktop'], density: 'editorial', aesthetic: 'spatial-glass' },
  '02-editorial-magazine':             { industries: ['consumer-media', 'collab-saas'], audiences: ['consumer', 'executive'], platforms: ['mobile-h5', 'desktop'], density: 'editorial', aesthetic: 'swiss-editorial' },
  '03-bento-grid':                     { industries: ['consumer-media', 'enterprise-erp'], audiences: ['consumer', 'executive'], platforms: ['mobile-h5', 'desktop'], density: 'editorial', aesthetic: 'apple-bento' },
  '04-soft-ceramic':                   { industries: ['industrial-ops', 'consumer-media'], audiences: ['consumer', 'operator'], platforms: ['mobile-h5'], density: 'editorial', aesthetic: 'expressive-craft' },
  '05-skeuomorphic-ticket':            { industries: ['commerce', 'consumer-media'], audiences: ['consumer'], platforms: ['mobile-h5'], density: 'editorial', aesthetic: 'expressive-craft' },
  '06-obsidian-gold-vip':              { industries: ['fintech', 'commerce', 'consumer-media'], audiences: ['consumer', 'executive'], platforms: ['mobile-h5'], density: 'editorial', aesthetic: 'expressive-craft' },
  '07-neo-brutalist-interactive':      { industries: ['consumer-media', 'commerce'], audiences: ['consumer'], platforms: ['mobile-h5', 'desktop'], density: 'editorial', aesthetic: 'expressive-craft' },
};

function inferTaxonomy(item, catId) {
  const override = EXPLICIT_TAGS[item.id];
  if (override) return override;

  const text = [
    item.name, item.en, item.bestFor || '', ...(item.scenarios || []), ...(item.interactions || []), ...(item.reusableParts || [])
  ].join(' ').toLowerCase();

  const industries = new Set();
  const audiences = new Set();
  const platforms = new Set();
  let density = 'medium';

  // Category baselines
  if (catId === 'h5-ai') {
    industries.add('ai-devtools');
    audiences.add('developer');
    audiences.add('employee');
    platforms.add('desktop');
    platforms.add('mobile-h5');
  } else if (catId === 'h5-editors') {
    industries.add('ai-devtools');
    industries.add('collab-saas');
    audiences.add('developer');
    audiences.add('operator');
    platforms.add('desktop');
    density = 'high';
  } else if (catId === 'h5-commerce') {
    industries.add('commerce');
    audiences.add('operator');
    audiences.add('consumer');
    platforms.add('desktop');
    platforms.add('mobile-h5');
  } else if (catId === 'h5-collab') {
    industries.add('collab-saas');
    industries.add('enterprise-erp');
    audiences.add('employee');
    audiences.add('operator');
    platforms.add('desktop');
    platforms.add('wecom');
  } else if (catId === 'h5-mobile') {
    industries.add('consumer-media');
    industries.add('universal');
    audiences.add('consumer');
    audiences.add('employee');
    platforms.add('mobile-h5');
    platforms.add('wecom');
  } else if (catId === 'data-viz') {
    industries.add('enterprise-erp');
    audiences.add('operator');
    audiences.add('executive');
    platforms.add('desktop');
    density = 'high';
  } else if (catId === 'h5-forms') {
    industries.add('universal');
    industries.add('enterprise-erp');
    audiences.add('operator');
    audiences.add('employee');
    platforms.add('desktop');
    platforms.add('mobile-h5');
  } else if (catId === 'h5-states') {
    industries.add('universal');
    industries.add('enterprise-erp');
    audiences.add('developer');
    audiences.add('operator');
    platforms.add('desktop');
  } else if (catId === 'h5-cards') {
    industries.add('commerce');
    industries.add('consumer-media');
    audiences.add('executive');
    audiences.add('consumer');
    platforms.add('desktop');
    platforms.add('mobile-h5');
    density = 'editorial';
  } else if (catId === 'motion-fx') {
    industries.add('universal');
    industries.add('consumer-media');
    audiences.add('consumer');
    audiences.add('developer');
    platforms.add('desktop');
    platforms.add('mobile-h5');
    density = 'editorial';
  } else {
    industries.add('universal');
    audiences.add('employee');
    audiences.add('operator');
    platforms.add('desktop');
    platforms.add('mobile-h5');
  }

  // Keyword refinements (word-bounded to avoid false positives like "detail" matching "ai" or "表单" matching "表")
  if (/金融|财资|财务|对账|账单|发票|货币|换汇|银行|k\s*线|\bohlc\b|\bkyc\b|司库|信用|资金|折算|含税|增值税/.test(text)) {
    industries.add('fintech');
    audiences.add('operator');
    audiences.add('executive');
  }
  if (/\berp\b|台账|审批|预算|\brbac\b|权限矩阵|审计日志|多租户|签批|公章|合规|合同|\bcrm\b|商机/.test(text)) {
    industries.add('enterprise-erp');
    audiences.add('operator');
    audiences.add('employee');
  }
  if (/\bgpu\b|算力|运维|监控|硬件|工业|\biot\b|\bsla\b|故障|遥测|终端日志|耗时分布|可用性|\buptime\b|集群|旋钮|\bled\b/.test(text)) {
    industries.add('industrial-ops');
    audiences.add('developer');
    if (/驾驶舱|仪表|监控|大屏|遥测/.test(text)) platforms.add('cockpit');
    density = 'high';
  }
  if (/\bai\b|\bagent\b|大模型|token\s*预算|\brag\b|\bprompt\b|语义检索|向量|盲测|评测|\bdiff\b|代码块|\bsql\b|\bjson\b|正则|\bwebhook\b|api\s*密钥|\bschema\b/.test(text)) {
    industries.add('ai-devtools');
    audiences.add('developer');
  }
  if (/电商|购物车|满减|优惠券|收银台|支付方式|物流|退款|定价|订阅|席位|\blicense\b|报价|结算/.test(text)) {
    industries.add('commerce');
  }
  if (/看板泳道|日程排班|站会|\bokr\b|团队投票|会议纪要|协同讨论|行内批注|工单分诊|路线图|知识库/.test(text)) {
    industries.add('collab-saas');
    audiences.add('employee');
  }
  if (/企微|企业微信|钉钉|审批流|站会打卡|语音消息|通讯录|侧边栏/.test(text)) {
    platforms.add('wecom');
    platforms.add('mobile-h5');
    audiences.add('employee');
  }
  if (/高管|\bceo\b|\bcfo\b|\bkpi\b|营收|毛利|转化漏斗|同期群|\broi\b|驾驶舱/.test(text)) {
    audiences.add('executive');
    if (catId === 'data-viz') platforms.add('cockpit');
  }
  if (/数据表|透视表|审批表|预算表|矩阵|台账|日志流|代码块|\bsql\b|\bjson\b|k\s*线|箱线|甘特|\brbac\b|审计|密钥|\bwebhook\b|分诊|负荷/.test(text)) {
    density = 'high';
  }
  if (/杂志|年报|bento|毛玻璃|证言|故事|遮罩|跑马灯|3d|聚光灯|空态|404|里程表|等轴/.test(text)) {
    density = 'editorial';
  }

  // Keep tags clean & concise (max 3 per facet)
  const cleanSet = (set, fallback) => {
    const arr = Array.from(set);
    if (arr.length > 1 && arr.includes('universal')) {
      const filtered = arr.filter((x) => x !== 'universal');
      if (filtered.length <= 2) return filtered.concat('universal');
      return filtered.slice(0, 3);
    }
    return arr.length ? arr.slice(0, 3) : fallback;
  };

  return {
    industries: cleanSet(industries, ['universal']),
    audiences: cleanSet(audiences, ['operator']),
    platforms: cleanSet(platforms, ['desktop']),
    density,
    aesthetic: normalizeAesthetic(item.aesthetic, item, catId),
  };
}

const regPath = path.join(ROOT, 'registry.json');
const existing = JSON.parse(fs.readFileSync(regPath, 'utf8'));
const enRegPath = path.join(ROOT, 'i18n/registry.en.json');
const enRegistry = fs.existsSync(enRegPath)
  ? JSON.parse(fs.readFileSync(enRegPath, 'utf8'))
  : {};

// Index existing metadata by file path
const existingByFile = new Map();
const oldCompLayer = existing.architecture.find((x) => x.id === 'components');
for (const c of oldCompLayer?.categories || []) {
  for (const it of c.items || []) existingByFile.set(it.file, it);
}
const oldTplLayer = existing.architecture.find((x) => x.id === 'templates');
for (const it of oldTplLayer?.items || []) existingByFile.set(it.file, it);

function parseMetaFromHtml(relFile) {
  const full = path.join(ROOT, relFile);
  const html = fs.readFileSync(full, 'utf8');
  const m = html.match(/<!--\s*AI_UI_KB_META\s*([\s\S]*?)-->/);
  if (!m) return null;
  try {
    return JSON.parse(m[1].trim());
  } catch (err) {
    throw new Error(`Invalid AI_UI_KB_META JSON in ${relFile}: ${err.message}`);
  }
}

function listHtml(relDir) {
  const full = path.join(ROOT, relDir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((f) => `${relDir}/${f}`);
}

const tokensCssSrc = fs.readFileSync(path.join(ROOT, 'tokens/tokens.css'), 'utf8');
const DEFINED_KB_VARS = new Set([...tokensCssSrc.matchAll(/(--kb-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));

const GHOST_TOKEN_MAP = {
  '--kb-surface': '--kb-card',
  '--kb-surface-card': '--kb-card',
  '--kb-surface-subtle': '--kb-card-subtle',
  '--kb-surface-elevated': '--kb-card-subtle',
  '--kb-surface-dark': '--kb-bg',
  '--kb-surface-glass': '--kb-glass-surface',
  '--kb-border-hairline': '--kb-border',
  '--kb-border-subtle': '--kb-border',
  '--kb-success': '--kb-status-success-fg',
  '--kb-status-ok': '--kb-status-success-fg',
  '--kb-semantic-pos': '--kb-status-success-fg',
  '--kb-semantic-success': '--kb-status-success-fg',
  '--kb-accent-emerald': '--kb-status-success-fg',
  '--kb-emerald': '--kb-status-success-fg',
  '--kb-accent-teal': '--kb-status-success-fg',
  '--kb-warning': '--kb-status-warning-fg',
  '--kb-semantic-warn': '--kb-status-warning-fg',
  '--kb-semantic-warning': '--kb-status-warning-fg',
  '--kb-accent-amber': '--kb-status-warning-fg',
  '--kb-amber': '--kb-status-warning-fg',
  '--kb-accent-orange': '--kb-accent-vermilion',
  '--kb-danger': '--kb-status-danger-fg',
  '--kb-semantic-danger': '--kb-status-danger-fg',
  '--kb-accent-rose': '--kb-status-danger-fg',
  '--kb-rose': '--kb-status-danger-fg',
  '--kb-accent-coral': '--kb-accent-hot-coral',
  '--kb-accent-blue': '--kb-status-info-fg',
  '--kb-semantic-info': '--kb-status-info-fg',
  '--kb-accent-sky': '--kb-chart-2',
  '--kb-accent-cyan': '--kb-accent-aurora-cyan',
  '--kb-violet': '--kb-chart-5',
  '--kb-indigo': '--kb-accent',
  '--kb-accent-indigo': '--kb-accent',
  '--kb-motion-spring': '--kb-ease-spring-snappy',
  '--kb-ease-spring': '--kb-ease-spring-snappy',
  '--kb-ease-bouncy': '--kb-ease-spring-bouncy',
};

function extractRealCssTokens(relFile) {
  const html = fs.readFileSync(path.join(ROOT, relFile), 'utf8');
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  if (!styleMatch) return [];
  const found = [];
  for (const m of styleMatch[1].matchAll(/var\(\s*(--kb-[a-z0-9-]+)/g)) {
    const tk = GHOST_TOKEN_MAP[m[1]] || m[1];
    if (DEFINED_KB_VARS.has(tk) && !found.includes(tk)) found.push(tk);
  }
  return found;
}

function normalizeTokensList(rawList, relFile) {
  const realCss = extractRealCssTokens(relFile);
  if (realCss.length >= 2) return realCss;
  const out = [];
  for (const raw of rawList || []) {
    const tk = GHOST_TOKEN_MAP[raw] || raw;
    if (!DEFINED_KB_VARS.has(tk)) {
      throw new Error(`Undefined token "${raw}" (mapped: "${tk}") in ${relFile}`);
    }
    if (!out.includes(tk)) out.push(tk);
  }
  for (const tk of realCss) {
    if (!out.includes(tk)) out.push(tk);
  }
  return out.length ? out : ['--kb-accent', '--kb-border', '--kb-font-mono'];
}

function buildFileUpdatedMap() {
  const committedAt = new Map();
  const fallbackCommittedAt = new Map();
  const dirtyFiles = new Set();
  const HOUSEKEEPING_RE = /^(?:chore|a11y|style|docs|i18n|fix)(?:\([^)]*\))?:/i;
  let maxCommittedMs = 0;
  let maxFallbackMs = 0;
  try {
    const logOut = execFileSync(
      'git',
      ['log', '--format=COMMIT %cI%x09%s', '--name-only', '--', 'components/', 'templates/'],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
    );
    let curIso = '';
    let curMs = 0;
    let curIsHousekeeping = false;
    for (const rawLine of logOut.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('COMMIT ')) {
        const rest = line.slice(7);
        const tabIdx = rest.indexOf('\t');
        curIso = (tabIdx >= 0 ? rest.slice(0, tabIdx) : rest).trim();
        const subject = tabIdx >= 0 ? rest.slice(tabIdx + 1).trim() : '';
        curMs = Date.parse(curIso) || 0;
        curIsHousekeeping = HOUSEKEEPING_RE.test(subject);
        if (curMs > maxFallbackMs) maxFallbackMs = curMs;
        if (!curIsHousekeeping && curMs > maxCommittedMs) maxCommittedMs = curMs;
      } else if (line.endsWith('.html') && curIso) {
        if (!fallbackCommittedAt.has(line)) fallbackCommittedAt.set(line, curIso);
        if (!curIsHousekeeping && !committedAt.has(line)) committedAt.set(line, curIso);
      }
    }
    if (process.env.AI_UI_KB_SKIP_DIRTY_NEW !== '1') {
      const statusOut = execFileSync(
        'git',
        ['status', '--porcelain', '--', 'components/', 'templates/'],
        { cwd: ROOT, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
      );
      for (const rawLine of statusOut.split('\n')) {
        if (!rawLine || rawLine.length < 4) continue;
        let filePart = rawLine.slice(3).trim();
        if (filePart.includes(' -> ')) filePart = filePart.split(' -> ').pop().trim();
        if ((filePart.startsWith('"') && filePart.endsWith('"')) || (filePart.startsWith("'") && filePart.endsWith("'"))) {
          filePart = filePart.slice(1, -1);
        }
        if (filePart.endsWith('.html')) dirtyFiles.add(filePart);
      }
    }
  } catch {
    // Fallback gracefully to existing registry timestamps or fs mtime if git is unavailable
  }
  const latestBaseMs = maxCommittedMs || maxFallbackMs;
  const dirtyBatchIso = dirtyFiles.size
    ? new Date(Math.max(Date.now(), latestBaseMs + 1000)).toISOString().replace(/\.\d{3}Z$/, 'Z')
    : '';
  return { committedAt, fallbackCommittedAt, dirtyFiles, dirtyBatchIso };
}

const FILE_UPDATED_INFO = buildFileUpdatedMap();

function normalizeItem(meta, relFile, catId) {
  const base = existingByFile.get(relFile) || {};
  const merged = { ...base, ...meta, file: relFile };
  if (!merged.themeSupport) {
    merged.themeSupport = merged.stageTone === 'dark' ? 'dark-only' : 'dual';
  }
  if (!merged.stageBgDark) {
    merged.stageBgDark = merged.stageTone === 'dark' ? (merged.stageBg || '#090b10') : '#090b10';
  }
  if (!merged.scenarios) merged.scenarios = [];
  merged.tokens = normalizeTokensList(merged.tokens, relFile);
  if (!merged.interactions) merged.interactions = [];
  const enMeta = (!merged.id.startsWith('_') && Object.prototype.hasOwnProperty.call(enRegistry, merged.id))
    ? enRegistry[merged.id]
    : {};
  merged.scenariosEn = meta.scenariosEn || enMeta.scenarios || merged.scenariosEn || [];
  merged.bestForEn = meta.bestForEn || enMeta.bestFor || merged.bestForEn || '';
  merged.avoidWhenEn = meta.avoidWhenEn || enMeta.avoidWhen || merged.avoidWhenEn || '';
  merged.reusablePartsEn = meta.reusablePartsEn || enMeta.reusableParts || merged.reusablePartsEn || [];
  merged.interactionsEn = meta.interactionsEn || enMeta.interactions || merged.interactionsEn || [];
  const tax = inferTaxonomy(merged, catId);
  merged.industries = tax.industries;
  merged.audiences = tax.audiences;
  merged.platforms = tax.platforms;
  merged.density = tax.density;
  merged.aesthetic = tax.aesthetic;
  merged.updatedAt = FILE_UPDATED_INFO.dirtyFiles.has(relFile)
    ? FILE_UPDATED_INFO.dirtyBatchIso
    : (FILE_UPDATED_INFO.committedAt.get(relFile)
      || FILE_UPDATED_INFO.fallbackCommittedAt.get(relFile)
      || base.updatedAt
      || fs.statSync(path.join(ROOT, relFile)).mtime.toISOString().replace(/\.\d{3}Z$/, 'Z'));
  delete merged.isNew;
  delete merged.category;
  return merged;
}

const newCategories = [];
let totalComps = 0;

for (const def of CATEGORY_DEFS) {
  const files = listHtml(def.dir);
  const items = [];
  for (const relFile of files) {
    const parsed = parseMetaFromHtml(relFile);
    const ex = existingByFile.get(relFile);
    if (!parsed && !ex) {
      throw new Error(`File ${relFile} has neither AI_UI_KB_META nor existing registry entry`);
    }
    items.push(normalizeItem(parsed || ex, relFile, def.id));
  }
  totalComps += items.length;
  newCategories.push({
    id: def.id,
    prefix: def.prefix,
    label: def.label,
    en: def.en,
    status: 'ready',
    guidePath: fs.existsSync(path.join(ROOT, def.guidePath)) ? def.guidePath : undefined,
    items,
  });
}

// Templates: keep curated order (existing TPL-1..4 first, then new TPL-5..10 sorted by num)
const tplFiles = listHtml('templates');
const tplItems = tplFiles.map((relFile) => {
  const parsed = parseMetaFromHtml(relFile);
  const ex = existingByFile.get(relFile);
  if (!parsed && !ex) {
    throw new Error(`Template ${relFile} missing metadata`);
  }
  return normalizeItem(parsed || ex, relFile, 'templates');
});
tplItems.sort((a, b) => {
  const na = parseInt(String(a.num || '99').replace(/\D/g, ''), 10) || 99;
  const nb = parseInt(String(b.num || '99').replace(/\D/g, ''), 10) || 99;
  return na - nb;
});

const totalAll = totalComps + tplItems.length;

const allSyncedItems = [...newCategories.flatMap((c) => c.items), ...tplItems];
const latestUpdatedMs = Math.max(0, ...allSyncedItems.map((it) => Date.parse(it.updatedAt) || 0));
const latestUpdatedAt = (allSyncedItems.find((it) => (Date.parse(it.updatedAt) || 0) === latestUpdatedMs) || {}).updatedAt || '';
let latestBatchCount = 0;
for (const it of allSyncedItems) {
  if (latestUpdatedMs > 0 && (Date.parse(it.updatedAt) || 0) === latestUpdatedMs) {
    it.isNew = true;
    latestBatchCount++;
  } else {
    delete it.isNew;
  }
}

existing.schemaVersion = '3.4.0';
existing.latestUpdatedAt = latestUpdatedAt;
existing.latestBatchCount = latestBatchCount;
existing.taxonomy = TAXONOMY;
const compLayer = existing.architecture.find((x) => x.id === 'components');
compLayer.label = `组件库（${totalComps} 套）`;
compLayer.summary = `${totalComps} 套零依赖精选基准件：` + newCategories.map((c) => `${c.label} ${c.items.length}`).join(' + ') + '。';
compLayer.summaryEn = `${totalComps} zero-dependency interactive dual-theme components across ${newCategories.length} categories.`;
compLayer.categories = newCategories;

const tplLayer = existing.architecture.find((x) => x.id === 'templates');
tplLayer.label = `整页模板（${tplItems.length} 套旗舰）`;
tplLayer.summary = `${tplItems.length} 套高辨识度真实业务整页模板，覆盖 BI 驾驶舱、DevExpress 级 ERP、研发迭代、财务账单、CRM、知识库、指标观测与 AI 中枢。`;
tplLayer.summaryEn = `${tplItems.length} flagship full-page business blueprints: BI cockpits, DevExpress-grade ERP, Linear, Stripe, Vercel, Attio, Notion, Grafana, PostHog & Raycast.`;
tplLayer.items = tplItems;

fs.writeFileSync(regPath, JSON.stringify(existing, null, 2) + '\n', 'utf8');

// Regenerate llms.txt cleanly (8-locale / EN + ZH header for international & domestic agents)
const llmsLines = [
  '# ai-ui-kb — AUK (Agent UI/UX Knowledge Base · EN / 中文 · 8 Locales)',
  '',
  `> Open-source UI & UX Knowledge Base for AI Agents and Project UI-Kit Selector (v${MINOR_VER} · ${totalAll} curated zero-dependency dual-theme demos · 8-locale workbench: ${totalComps} components across ${newCategories.length} categories + ${tplItems.length} flagship business blueprints + 5-dimension Industry/Audience/Platform/Density/Aesthetic taxonomy + DevExpress-grade ERP Power Grid suite + W3C DTCG 2025.10 Design Tokens + Automated Headless Chrome Light/Dark CI Audit).`,
  `> 开源面向 AI 的 UI/UX 知识库（v${MINOR_VER} · ${totalAll} 套零依赖精选范本 · 8 语言工作台：${totalComps} 套深度分类组件 + ${tplItems.length} 套旗舰整页模板 + 5 维行业/受众/终端/密度/流派标签体系 + DevExpress 级 ERP 套件 + 全量明暗双态 + W3C DTCG 2025.10 Tokens + 无头 Chrome 全量质检）。`,
  '',
  'Repository: https://github.com/zlz3907/ai-ui-kb',
  'Live Workbench (English): https://zlz3907.github.io/ai-ui-kb/?lang=en',
  'Live Workbench (中文): https://zlz3907.github.io/ai-ui-kb/?lang=zh',
  `Raw Base URL: ${RAW_BASE}`,
  'License: MIT',
  '',
  '## 5-Dimension Selection Taxonomy (in `registry.json` -> `taxonomy`)',
  `- **Industries**: ${TAXONOMY.industries.map((x) => `\`${x.id}\` (${x.label})`).join(' · ')}`,
  `- **Audiences**: ${TAXONOMY.audiences.map((x) => `\`${x.id}\` (${x.label})`).join(' · ')}`,
  `- **Platforms**: ${TAXONOMY.platforms.map((x) => `\`${x.id}\` (${x.label})`).join(' · ')}`,
  `- **Density**: ${TAXONOMY.density.map((x) => `\`${x.id}\` (${x.label})`).join(' · ')}`,
  `- **Aesthetics**: ${TAXONOMY.aesthetics.map((x) => `\`${x.id}\` (${x.label})`).join(' · ')}`,
  '',
  '## Core Principles for AI Agents',
  '- Treat `tokens/tokens.css`, `registry.json`, and `components/**/*.html` as the canonical visual & interaction source of truth.',
  '- Always check `guidelines/anti-patterns.md` (11 Do / Don\'t rules) and `guidelines/ecosystem-standards.md` before outputting UI code.',
  '- Always enforce mobile ergonomics (`44px` hit target, `tabular-nums`, `minmax(0,1fr)`, `min-width:0`, `white-space:nowrap` on buttons/badges, `.kb-card-btn` on multi-line buttons, Safari `@supports` glass fallback, `prefers-reduced-motion`) and dual Light/Dark theme tokens.',
  '',
  '## Foundations, Anti-Patterns & Ecosystem Standards',
  `- [Design Tokens JSON](${RAW_BASE}tokens/design-tokens.json): W3C DTCG 2025.10 compliant single source of truth (structured sRGB color, dimension, duration, typography, shadow, and Light/Dark theme aliases).`,
  `- [Design Tokens CSS](${RAW_BASE}tokens/tokens.css): Drop-in \`--kb-*\` CSS custom properties, dark mode overrides, glassmorphism/tactile/card-btn utilities, and reduced-motion rules.`,
  `- [W3C DTCG 2025.10 & WCAG 2.1 AA Standards](${RAW_BASE}guidelines/dtcg-wcag-standards.md): Normative learning manual and automated CI guardrails for W3C DTCG 2025.10 (Format / Color / Resolver), WCAG 2.1 AA (1.4.3 / 1.4.11 / 2.4.7), and official authoritative URLs.`,
  `- [AI UI Anti-Patterns (Do / Don't)](${RAW_BASE}guidelines/anti-patterns.md): 11 concrete Do / Don't guardrails preventing AI slop, overflow wraps, and native button alignment traps.`,
  `- [Ecosystem & Craft Standards](${RAW_BASE}guidelines/ecosystem-standards.md): Curated external standards for Icons (Tabler / Lucide / Phosphor / Iconify), Headless Tables (TanStack Table), Forms & Primitives (Reka UI / Radix / Zod), Charts, and Motion.`,
  `- [Mobile H5 Interaction Patterns](${RAW_BASE}interactions/mobile-h5-patterns.md): Touch press scroll-cancel (>8px), rAF 3D tilt, Safari glass fallback, 60fps mobile baselines.`,
  '',
];

for (const cat of newCategories) {
  llmsLines.push(`## Components — ${cat.en} / ${cat.label} (${cat.items.length} Demos)`);
  if (cat.guidePath) {
    llmsLines.push(`- [${cat.en} Guide](${RAW_BASE}${cat.guidePath})`);
  }
  for (const it of cat.items) {
    const desc = it.bestFor || (it.scenarios || []).join(' / ');
    llmsLines.push(`- [${it.num} ${it.en}](${RAW_BASE}${it.file}): ${it.name}${desc ? ' — ' + desc : ''}`);
  }
  llmsLines.push('');
}

llmsLines.push(`## Templates — Flagship Full-Page Blueprints (${tplItems.length} Demos)`);
llmsLines.push(`- [Templates Guide](${RAW_BASE}templates/README.md)`);
for (const it of tplItems) {
  const desc = it.bestFor || (it.scenarios || []).join(' / ');
  llmsLines.push(`- [${it.num} ${it.en}](${RAW_BASE}${it.file}): ${it.name}${desc ? ' — ' + desc : ''}`);
}
llmsLines.push('');

llmsLines.push(
  '## Framework Adapters & AI Distribution',
  `- [Adapters Overview](${RAW_BASE}adapters/README.md)`,
  `- [Headless Interaction Primitives JS](${RAW_BASE}adapters/headless/interactions.js)`,
  `- [Headless Interaction Types](${RAW_BASE}adapters/headless/interactions.d.ts)`,
  `- [Tailwind CSS v4 Theme](${RAW_BASE}adapters/tailwind/tailwind-theme.css)`,
  `- [Tailwind CSS v3 Preset](${RAW_BASE}adapters/tailwind/tailwind.preset.js)`,
  `- [Vue 3 Composables & Directive](${RAW_BASE}adapters/vue3/composables.ts)`,
  `- [Vue 3 Reference SFC](${RAW_BASE}adapters/vue3/ObsidianVipCard.vue)`,
  `- [Installable Agent Skill](${RAW_BASE}skills/ai-ui-kb/SKILL.md)`,
  `- [Zero-Dependency CLI](${RAW_BASE}bin/ai-ui-kb.mjs)`,
  `- [Structured Component Registry](${RAW_BASE}registry.json)`,
  `- [AI System Prompts & Cursor Rules](${RAW_BASE}prompts/ai-system-prompt.md)`,
  `- [Interactive Workbench Gallery](${RAW_BASE}index.html)`,
  ''
);

fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsLines.join('\n'), 'utf8');

function escapeMdCell(v) {
  return String(v || '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function formatThemeSupport(themeSupport) {
  if (themeSupport === 'dark-only') return '暗色专属';
  if (themeSupport === 'light-only') return '浅色专属';
  return '明暗双态';
}

function syncDirectoryReadmes(categories, templates) {
  const escList = (arr, limit = 2) => escapeMdCell((Array.isArray(arr) ? arr : []).slice(0, limit).join('、') || '—');

  for (const cat of categories) {
    const guideRel = cat.guidePath || `components/${cat.id}/README.md`;
    const catDir = path.posix.dirname(guideRel);
    const readmePath = path.join(ROOT, guideRel);
    const lines = [
      `# ${cat.label}组件库（\`${catDir}/\` · ${cat.items.length} 套）`,
      '',
      `本目录收录 **${cat.items.length} 套零依赖单文件 ${cat.en} 组件**。全部内联完整 HTML / CSS / 原生 JS / SVG，默认适配 \`?theme=dark\` 与 \`postMessage\` 明暗双态（标记「暗色专属」除外）、\`?embed=1\` 紧凑嵌入与 \`?phone=1\` 移动端适配，并通过 WCAG 2.1 AA 焦点/动效/无障碍与 320px 零横向溢出质检。`,
      '',
      '> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。',
      '',
      '| 编号 | 文件名 | 组件名称 | 视觉流派 | 主题支持 | 适用场景 | 关键交互 |',
      '| --- | --- | --- | --- | --- | --- | --- |',
    ];
    for (const it of cat.items) {
      const fileName = path.basename(it.file);
      lines.push(
        `| **${escapeMdCell(it.num)}** | \`${fileName}\` | **${escapeMdCell(it.name)}**<br>${escapeMdCell(it.en)} | \`${escapeMdCell(it.aesthetic)}\` | ${formatThemeSupport(it.themeSupport)} | ${escList(it.scenarios, 3)} | ${escList(it.interactions, 2)} |`
      );
    }
    if (cat.id === 'h5-cards') {
      lines.push(
        '',
        '---',
        '',
        '## 与 Design Tokens 的映射关系',
        '',
        '每套卡片虽为单文件零依赖实现，但其配色、圆角、阴影与动效曲线均与 [`../../tokens/tokens.css`](../../tokens/tokens.css) 保持同源：',
        '- 语义表面与排版：`--kb-bg` / `--kb-card` / `--kb-text` / `--kb-border` / `--kb-font-sans` / `--kb-font-serif`',
        '- 毛玻璃：`--kb-glass-surface` / `--kb-glass-filter` / `--kb-shadow-glass`',
        '- 轻陶瓷 / 曜石黑金 / 新粗野：使用独立 `skin.*` 主题变量与同心圆角阶梯',
      );
    }
    lines.push('');
    fs.writeFileSync(readmePath, lines.join('\n'), 'utf8');
  }

  const tplReadmePath = path.join(ROOT, 'templates/README.md');
  const tplLines = [
    `# 旗舰整页业务模板（\`templates/\` · ${templates.length} 套）`,
    '',
    `${templates.length} 套具备高视觉辨识度、零 AI 塑料味的真实业务整页样板，全部通过无头 Chrome 明暗双态、WCAG 2.1 AA 焦点/动效/无障碍与 320px/373px 窄屏零溢出质检。`,
    '',
    '> 本文件由 `scripts/sync-catalog.mjs` 根据 `registry.json` 自动生成，请勿手工改动表格行。',
    '',
    '| 编号 | 文件名 | 模板名称 | 视觉流派 | 主题支持 | 适用场景 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const it of templates) {
    const fileName = path.basename(it.file);
    tplLines.push(
      `| **${escapeMdCell(it.num)}** | \`${fileName}\` | **${escapeMdCell(it.name)}**<br>${escapeMdCell(it.en)} | \`${escapeMdCell(it.aesthetic)}\` | ${formatThemeSupport(it.themeSupport)} | ${escList(it.scenarios, 3)} |`
    );
  }
  tplLines.push('');
  fs.writeFileSync(tplReadmePath, tplLines.join('\n'), 'utf8');
}

syncDirectoryReadmes(newCategories, tplItems);

console.log(`✓ Synced registry.json, llms.txt & ${newCategories.length + 1} directory READMEs (v${PKG_VERSION}): ${totalAll} total demos (${totalComps} components across ${newCategories.length} categories + ${tplItems.length} flagship templates) with 5-dim taxonomy`);
console.log(`  latestUpdatedAt: ${latestUpdatedAt} (${latestBatchCount} NEW)`);
for (const c of newCategories) {
  console.log(`  - ${c.label.padEnd(10)} (${c.id.padEnd(13)}): ${c.items.length}`);
}
console.log(`  - 旗舰整页模板   (templates    ): ${tplItems.length}`);
