import type { Locale, LocalizedText } from '../config/site';

export interface BlogTaxonomy {
  category: string;
  subcategory: string;
}

const CATEGORY_META: Record<string, { label: LocalizedText; desc: LocalizedText; order: number }> = {
  'AI Infra': {
    label: { zh: 'AI Infra', en: 'AI Infra' },
    desc: {
      zh: '大模型系统底层原理、第一性原理性能算账、编译运行时与推理调度架构笔记。',
      en: 'First-principles LLM systems: Transformer execution, Roofline analysis, compilers/runtime, and serving architecture.',
    },
    order: 1,
  },
  '论文精读': {
    label: { zh: '论文精读', en: 'Paper Notes' },
    desc: {
      zh: 'MLSys、EuroSys 等顶会论文与系统方向综述精读卡片。',
      en: 'Structured reading notes and surveys across MLSys, EuroSys, and edge LLM serving.',
    },
    order: 2,
  },
  '理论基础': {
    label: { zh: '理论基础', en: 'Foundations' },
    desc: {
      zh: '博弈论、均衡分析与分布式决策建模基础笔记。',
      en: 'Game theory, equilibrium analysis, and mathematical foundations for distributed systems.',
    },
    order: 3,
  },
  '技术随笔': {
    label: { zh: '技术随笔', en: 'Notes' },
    desc: {
      zh: '其他工程实践与综合技术记录。',
      en: 'General engineering notes and miscellaneous technical write-ups.',
    },
    order: 99,
  },
};

const SUBCATEGORY_META: Record<string, { label: LocalizedText; order: number }> = {
  '模型架构与注意力': {
    label: { zh: '模型架构与注意力', en: 'Architecture & Attention' },
    order: 1,
  },
  '第一性原理与性能分析': {
    label: { zh: '第一性原理与性能分析', en: 'First Principles & Roofline' },
    order: 2,
  },
  '编译与运行时优化': {
    label: { zh: '编译与运行时优化', en: 'Compilers & Runtime' },
    order: 3,
  },
  '推理调度与系统架构': {
    label: { zh: '推理调度与系统架构', en: 'Serving & Scheduling' },
    order: 4,
  },
  '分布式训练与 RL Infra': {
    label: { zh: '分布式训练与 RL Infra', en: 'Training & RL Infra' },
    order: 5,
  },
  'MLSys 2025': {
    label: { zh: 'MLSys 2025', en: 'MLSys 2025' },
    order: 10,
  },
  '前沿综述': {
    label: { zh: '前沿综述', en: 'Systems Surveys' },
    order: 11,
  },
  '端侧模型': {
    label: { zh: '端侧模型', en: 'On-Device LLMs' },
    order: 12,
  },
  '博弈论': {
    label: { zh: '博弈论', en: 'Game Theory' },
    order: 20,
  },
  '综合笔记': {
    label: { zh: '综合笔记', en: 'General' },
    order: 99,
  },
};

const SERIES_FALLBACK: Record<string, BlogTaxonomy> = {
  'MLSys 2025': { category: '论文精读', subcategory: 'MLSys 2025' },
  'AI Systems Survey': { category: '论文精读', subcategory: '前沿综述' },
  'Edge & LLMs': { category: '论文精读', subcategory: '端侧模型' },
  'Game Theory': { category: '理论基础', subcategory: '博弈论' },
};

export function resolveBlogTaxonomy(data: {
  category?: string;
  subcategory?: string;
  series?: string;
}): BlogTaxonomy {
  if (data.category) {
    return {
      category: data.category,
      subcategory: data.subcategory || data.series || '综合笔记',
    };
  }

  if (data.series && SERIES_FALLBACK[data.series]) {
    const mapped = SERIES_FALLBACK[data.series];
    return {
      category: mapped.category,
      subcategory: data.subcategory || mapped.subcategory,
    };
  }

  return {
    category: '技术随笔',
    subcategory: data.subcategory || data.series || '综合笔记',
  };
}

export function getCategoryLabel(category: string, lang: Locale): string {
  return CATEGORY_META[category]?.label[lang] || category;
}

export function getCategoryDesc(category: string, lang: Locale): string {
  return CATEGORY_META[category]?.desc[lang] || '';
}

export function getCategoryOrder(category: string): number {
  return CATEGORY_META[category]?.order ?? 50;
}

export function getSubcategoryLabel(subcategory: string, lang: Locale): string {
  return SUBCATEGORY_META[subcategory]?.label[lang] || subcategory;
}

export function getSubcategoryOrder(subcategory: string): number {
  return SUBCATEGORY_META[subcategory]?.order ?? 50;
}
