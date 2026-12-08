import type { Locale, LocalizedText } from '../config/site';

export const UI_TEXT = {
  en: {
    nav: {
      home: 'Home',
      publications: 'Publications',
      experiences: 'Experiences',
      blog: 'Blog',
      life: 'Life',
      cv: 'CV',
      search: 'Search',
      menu: 'Menu',
      close: 'Close',
      pureMode: 'Pure',
      pureModeFull: 'Pure Mode (No Background)',
      shuffleBg: 'Next wallpaper',
      toggleBg: 'Toggle pure homepage mode',
    },
    home: {
      recentUpdates: 'Recent Updates',
      selectedPapers: 'Selected Publications',
      allPapers: 'All publications',
      experiencesTitle: 'Research & Engineering',
      allExperiences: 'Full timeline',
      latestNotes: 'Technical Notes',
      allNotes: 'All articles',
      lifeTitle: 'Life & More',
      lifeSubtitle: 'Beyond papers & clusters — essays, reading notes, toolbox, and snapshots.',
      visitLife: 'Explore all',
      viewCv: 'View CV',
      contactMe: 'Email',
      supervisedBy: 'Advised by',
      and: 'and',
    },
    publications: {
      title: 'Publications',
      subtitle: 'Journal articles and preprints on GUI agent privacy, cluster colocation, serverless computing, and privacy-aware workflow scheduling.',
      mentorNote: 'Note: † denotes mentors; * denotes corresponding author.',
      scholarPrefix: 'Full citation profile on',
      filterAll: 'All',
      filterJournals: 'Journals',
      filterManuscripts: 'Preprints',
      filterConferences: 'Conferences',
      allYears: 'All years',
      searchPlaceholder: 'Filter by title, author, venue, or DOI…',
      abstract: 'Abstract',
      bibtex: 'BibTeX',
      copyBibtex: 'Copy BibTeX',
      downloadBib: 'Download .bib',
      exportAllBib: 'Export All .bib',
      copied: 'Copied!',
      paper: 'Paper',
      code: 'Code',
      slides: 'Slides',
      empty: 'No publications match the current filter.',
    },
    experiences: {
      title: 'Experiences & Education',
      subtitle: 'Industry collaborations, systems research projects, and academic background.',
      projectsHeading: 'Research & Industry Projects',
      educationHeading: 'Education',
      overview: 'Overview',
      responsibilities: 'Key Contributions',
      outcome: 'Outcome',
    },
    blog: {
      title: 'Technical Blog & Reading Notes',
      subtitle: 'Structured notes by topic on AI Infra, LLM serving, MLSys papers, edge models, and game theory.',
      searchPlaceholder: 'Search notes by title, category, tag, or topic…',
      categoryLabel: 'Category',
      subcategoryLabel: 'Subcategory',
      tagLabel: 'Tags',
      allCategories: 'All categories',
      allSubcategories: 'All subcategories',
      allSeries: 'All series',
      allTags: 'All tags',
      articlesCount: 'articles',
      readTimeUnit: 'min read',
      tocTitle: 'On this page',
      backToBlog: 'Back to all notes',
      previousPost: 'Previous',
      nextPost: 'Next',
      copyCode: 'Copy',
      copiedCode: 'Copied',
      noResults: 'No matching articles found.',
      commentsTitle: 'Comments',
      commentsSetupNotice: 'Giscus comments are ready to activate. Enable GitHub Discussions in repository settings and fill in repoId / categoryId in src/config/site.ts.',
    },
    life: {
      title: 'Life & More',
      subtitle: 'Essays, books, everyday tools, and visual moments outside research.',
      allModules: 'All',
      customizeLayout: 'Module Layout Presets',
      customizeHint: 'Toggle modules below to preview adaptive 1 / 2 / 3 / 4-module layouts in real time, then copy the snippet into src/config/site.ts to save permanently.',
      copyConfig: 'Copy site.ts config',
      configCopied: 'Config copied!',
      resetConfig: 'Reset',
      activeCountLabel: 'Active modules',
      layoutPresetNames: {
        0: 'Hidden (0 modules)',
        1: 'Full-Width Feature (1 module)',
        2: 'Balanced Side-by-Side (2 modules)',
        3: 'Balanced Trio (3 modules)',
        4: '2×2 Grid (4 modules)',
      },
      modules: {
        essays: { title: 'Essays', short: 'Essays', desc: 'Reflections and notes beyond code' },
        reading: { title: 'Reading', short: 'Reading', desc: 'Books & long-reads worth revisiting' },
        uses: { title: 'Toolbox', short: 'Toolbox', desc: 'Research workflow, editors & gear' },
        gallery: { title: 'Gallery', short: 'Gallery', desc: 'Walks, study corners & light' },
      },
      readEssay: 'Read more',
      backToLife: 'Back to Life & More',
      templateNotice: 'Starter items — freely edit or replace in src/content/essays/ and src/data/garden.ts.',
    },
    cv: {
      title: 'Curriculum Vitae',
      subtitle: 'Academic & engineering summary.',
      downloadPdf: 'Download / Export PDF',
      printHint: 'Opens clean print-to-PDF layout',
      education: 'Education',
      researchInterests: 'Research Interests',
      publications: 'Publications',
      projects: 'Research & Engineering Projects',
      skills: 'Technical Stack',
    },
    search: {
      placeholder: 'Search posts, papers, essays, books, tools…',
      hint: 'Press ESC to close · Type to filter instantly',
      empty: 'No matching entries found.',
      types: {
        blog: 'Blog',
        publication: 'Paper',
        essay: 'Essay',
        reading: 'Book',
        uses: 'Tool',
      },
    },
    footer: {
      rights: 'VIS HOME · For better.',
      rss: 'RSS Feed',
      backToTop: 'Back to top',
    },
  },
  zh: {
    nav: {
      home: '首页',
      publications: '论文',
      experiences: '经历',
      blog: '博客',
      life: '日常',
      cv: '简历',
      search: '搜索',
      menu: '菜单',
      close: '关闭',
      pureMode: '纯净',
      pureModeFull: '纯净主页模式',
      shuffleBg: '换一张背景',
      toggleBg: '切换纯净主页 / 插画背景',
    },
    home: {
      recentUpdates: '近期动态',
      selectedPapers: '代表论文',
      allPapers: '全部论文',
      experiencesTitle: '科研与工程实践',
      allExperiences: '完整经历',
      latestNotes: '最新技术笔记',
      allNotes: '全部文章',
      lifeTitle: '日常与分享',
      lifeSubtitle: '科研与代码之外——随笔记录、阅读书单、常用工具与相册瞬间。',
      visitLife: '查看全部',
      viewCv: '查看简历',
      contactMe: '联系邮箱',
      supervisedBy: '导师：',
      and: '与',
    },
    publications: {
      title: '论文发表',
      subtitle: '围绕云端 GUI Agent 隐私保护、异构集群混部调度、Serverless 计算与多隐私级工作流调度的期刊论文与预印本。',
      mentorNote: '注：标有 † 的作者为指导老师，标有 * 的作者为通讯作者。',
      scholarPrefix: '完整引用与学术主页见',
      filterAll: '全部',
      filterJournals: '期刊论文',
      filterManuscripts: '预印本',
      filterConferences: '会议论文',
      allYears: '全部年份',
      searchPlaceholder: '按标题、作者、期刊或 DOI 检索…',
      abstract: '摘要',
      bibtex: 'BibTeX',
      copyBibtex: '复制 BibTeX',
      downloadBib: '下载 .bib',
      exportAllBib: '导出全部 .bib',
      copied: '已复制',
      paper: '原文链接',
      code: '代码仓库',
      slides: '幻灯片',
      empty: '没有符合当前筛选条件的论文。',
    },
    experiences: {
      title: '科研项目与教育背景',
      subtitle: '产学研合作经历、系统调度项目实践与求学路径。',
      projectsHeading: '核心科研与工程项目',
      educationHeading: '教育背景',
      overview: '项目背景',
      responsibilities: '核心贡献',
      outcome: '项目成果',
    },
    blog: {
      title: '技术博客与学习笔记',
      subtitle: '按大类与子类系统整理 AI Infra、大模型推理服务、MLSys 论文精读、端侧模型与博弈论笔记。',
      searchPlaceholder: '搜索标题、分类、标签或主题…',
      categoryLabel: '大类',
      subcategoryLabel: '子类',
      tagLabel: '标签',
      allCategories: '全部大类',
      allSubcategories: '全部子类',
      allSeries: '全部专栏',
      allTags: '全部标签',
      articlesCount: '篇文章',
      readTimeUnit: '分钟阅读',
      tocTitle: '文章目录',
      backToBlog: '返回博客列表',
      previousPost: '上一篇',
      nextPost: '下一篇',
      copyCode: '复制',
      copiedCode: '已复制',
      noResults: '没有找到匹配的文章。',
      commentsTitle: '文章评论',
      commentsSetupNotice: 'Giscus 评论组件已就绪：在 GitHub 仓库开启 Discussions 并将 repoId / categoryId 填入 src/config/site.ts 即可自动启用。',
    },
    life: {
      title: '日常与分享',
      subtitle: '科研与写代码之外的随笔、书单、效率工具与相册。',
      allModules: '全部',
      customizeLayout: '模块布局预案切换',
      customizeHint: '可在此勾选任意 1~4 个模块实时预览不同数量的自适应排版预案，满意后点击“复制配置”粘贴到 src/config/site.ts 即可永久生效。',
      copyConfig: '复制 site.ts 配置',
      configCopied: '配置已复制！',
      resetConfig: '恢复默认',
      activeCountLabel: '当前展示模块数',
      layoutPresetNames: {
        0: '全部隐藏（0 模块）',
        1: '单模块全宽舒展（1 模块）',
        2: '双模块对称并排（2 模块）',
        3: '三模块均衡列阵（3 模块）',
        4: '四模块 2×2 网格（4 模块）',
      },
      modules: {
        essays: { title: '随笔', short: '随笔', desc: '技术之外的思考、日常与阶段总结' },
        reading: { title: '书单', short: '书单', desc: '值得反复翻阅的书籍与好文章' },
        uses: { title: '工具箱', short: '工具箱', desc: '科研工作流、编辑器与常用装备' },
        gallery: { title: '相册', short: '相册', desc: '光影、校园秋色与桌面日常' },
      },
      readEssay: '阅读全文',
      backToLife: '返回日常与分享',
      templateNotice: '以下预置内容为示范条目，后续可在 src/content/essays/ 与 src/data/garden.ts 中自由替换。',
    },
    cv: {
      title: '个人简历 · CV',
      subtitle: '学术研究与系统工程履历概览。',
      downloadPdf: '下载 / 导出 PDF',
      printHint: '将打开精排打印视图，可直接另存为 PDF',
      education: '教育背景',
      researchInterests: '研究方向',
      publications: '学术发表',
      projects: '科研与工程经历',
      skills: '技术栈与方法',
    },
    search: {
      placeholder: '搜索博客、论文、随笔、书单与工具…',
      hint: '按 ESC 关闭 · 输入关键词即时检索',
      empty: '未找到相关内容。',
      types: {
        blog: '博客',
        publication: '论文',
        essay: '随笔',
        reading: '书单',
        uses: '工具',
      },
    },
    footer: {
      rights: 'VIS HOME · For better.',
      rss: 'RSS 订阅',
      backToTop: '返回顶部',
    },
  },
} as const;

export function t(text: LocalizedText, lang: Locale): string {
  return text[lang];
}

export function localePath(path: string, lang: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'en') {
    return normalized;
  }
  if (normalized === '/') {
    return '/zh/';
  }
  if (normalized.startsWith('/zh/')) {
    return normalized;
  }
  return `/zh${normalized}`;
}

export function switchLocalePath(pathname: string, targetLang: Locale): string {
  const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (targetLang === 'zh') {
    if (cleanPath === '/zh/' || cleanPath.startsWith('/zh/')) return cleanPath;
    return cleanPath === '/' ? '/zh/' : `/zh${cleanPath}`;
  } else {
    if (cleanPath === '/zh/') return '/';
    if (cleanPath.startsWith('/zh/')) return cleanPath.slice(3) || '/';
    return cleanPath;
  }
}

export function formatDate(date: Date | string, lang: Locale): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return String(date);
  if (lang === 'zh') {
    return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  }
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function estimateReadTime(content: string): number {
  const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (content.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[a-zA-Z0-9_]+/g) || []).length;
  const minutes = Math.ceil(chineseChars / 320 + englishWords / 200);
  return Math.max(1, minutes);
}
