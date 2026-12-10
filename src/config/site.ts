export type Locale = 'en' | 'zh';

export interface LocalizedText {
  en: string;
  zh: string;
}

export interface NewsItem {
  date: string;
  category: 'paper' | 'note' | 'project' | 'life';
  text: LocalizedText;
  link?: string;
}

export const SITE_CONFIG = {
  siteUrl: 'https://betterzian.github.io',
  brand: {
    monogram: 'V',
    title: {
      en: 'VIS HOME',
      zh: 'VIS HOME',
    },
    tagline: {
      en: 'For better. · Systems Research & Technical Notes',
      zh: 'For better. · 计算机系统研究与技术笔记',
    },
    description: {
      en: 'VIS HOME — Personal homepage of Zian Yuan, Computer Science researcher focusing on cluster colocation, serverless scheduling, and LLM serving systems.',
      zh: 'VIS HOME — Zian Yuan 的个人主页，专注异构集群混部调度、Serverless 与大模型推理系统，记录论文发表与工程实践。',
    },
  },

  /**
   * 双端随机背景图池配置（桌面端 & 手机端独立池）
   * - 每次刷新主页自动从当前设备对应的池中随机抽取一张（避免连续重复）
   * - 顶栏与手机抽屉提供「纯净主页」一键开关及「换一张」快捷按钮
   * - 如需增删背景图，直接放入 public/images/bg/desktop/ 或 mobile/ 并在下方数组登记即可
   */
  background: {
    enabled: true,
    defaultPureMode: false,
    opacityLight: 0.52,
    opacityDark: 0.32,
    desktopPool: [
      { src: '/images/bg/desktop/klee-drawing.webp', position: 'center center', label: 'D1 · 暖阳画画可莉' },
      { src: '/images/bg/desktop/klee-petals.webp', position: 'right center', label: 'D2 · 暮色花瓣可莉' },
      { src: '/images/bg/desktop/klee-lakeside.webp', position: 'right center', label: 'D4 · 蒙德湖畔可莉' },
      { src: '/images/bg/desktop/klee-library.webp', position: 'right center', label: 'D5 · 午后书房可莉' },
    ],
    mobilePool: [
      { src: '/images/bg/mobile/klee-ribbon.webp', position: 'center 18%', label: 'M1 · 暖金丝带可莉' },
      { src: '/images/bg/mobile/klee-sky.webp', position: 'center 20%', label: 'M2 · 晴空嘟嘟可可莉' },
      { src: '/images/bg/mobile/klee-petals.webp', position: 'center 20%', label: 'M3 · 暮色花瓣可莉' },
      { src: '/images/bg/mobile/klee-meadow.webp', position: 'center bottom', label: 'M5 · 蒲公英草地可莉' },
    ],
  },

  /**
   * 个人资料总控配置（中英双语）
   * 修改此处即可同步更新首页、关于区、页脚与在线简历（CV）页面。
   */
  profile: {
    name: {
      en: 'Zian Yuan',
      zh: 'Zian Yuan', // TODO: 如需显示中文姓名，可直接修改此处
    },
    roleBadge: {
      en: 'Computer Science · Systems & AI Infra',
      zh: '计算机科学 · 系统架构与 AI 基础设施',
    },
    bio: {
      en: 'I am a Computer Science researcher at the Key Laboratory of Computer Network and Information Integration, Southeast University (supervised by Prof. Xiaoping Li and Dr. Shuang Wang). My research focuses on hybrid deployment (colocation) for microservices and machine learning workloads in clusters, combining distributed algorithms, time-series prediction, reinforcement learning, and graph neural networks.',
      zh: '毕业于东南大学计算机科学与工程学院（计算机网络和信息集成教育部重点实验室），师从李小平教授与王爽老师。主要研究方向为集群中微服务与机器学习任务的混合部署（Colocation）与资源调度，结合分布式算法、时间序列预测、强化学习与图神经网络，同时持续关注大模型推理系统与 Agentic AI 基础设施。',
    },
    shortBio: {
      en: 'Exploring cluster colocation, Kubernetes scheduling, serverless function chains, and LLM serving systems.',
      zh: '探索异构集群混部、Kubernetes 调度、Serverless 函数链与大模型推理服务系统。',
    },
    affiliation: {
      en: 'Southeast University, Nanjing, China',
      zh: '中国 · 南京 · 东南大学',
    },
    location: {
      en: 'Nanjing, China',
      zh: '中国 · 南京',
    },
    avatar: '/images/profile.jpg',
    email: 'zian.yuan@outlook.com',
    supervisors: [
      {
        name: { en: 'Prof. Xiaoping Li', zh: '李小平教授' },
        url: 'https://www.scholat.com/xpli',
      },
      {
        name: { en: 'Dr. Shuang Wang', zh: '王爽老师' },
        url: 'https://cs.seu.edu.cn/2022/0218/c23024a399055/page.htm',
      },
    ],
    researchInterests: {
      en: [
        'GUI Agent Privacy & Security',
        'Cluster Colocation & Resource Scheduling',
        'Serverless & Cloud-Edge-End Computing',
        'LLM Inference & Diffusion Serving (MLSys)',
        'Reinforcement Learning & Graph Neural Networks',
        'Distributed Algorithms & Game Theory',
      ],
      zh: [
        'GUI Agent 隐私保护与安全中间件',
        '异构集群混部（Colocation）与资源调度',
        'Serverless 与云-边-端协同计算',
        '大模型推理与扩散模型服务系统（MLSys）',
        '强化学习、时序预测与图神经网络',
        '分布式算法与博弈论建模',
      ],
    },
    socials: {
      github: 'https://github.com/betterzian',
      googleScholar: 'https://scholar.google.com/citations?user=3O7gtqQAAAAJ',
      orcid: 'https://orcid.org/0009-0001-8841-6152',
    },
    /**
     * 可选：将你的个人简历 PDF 放入 public/cv.pdf 后，将此处改为 '/cv.pdf'。
     * 留空时，简历页的“下载 / 导出 PDF”按钮会自动触发高精排版的浏览器打印导出 PDF。
     */
    cvPdfUrl: '',
  },

  /**
   * 模块显示总开关（支持一键增删模块，页面会自动按数量套用最佳排版预案）
   * - 启用 0 个：自动隐藏对应区块/导航入口，不留空白
   * - 启用 1 个：全宽舒展展示（Full-width Feature）
   * - 启用 2 个：桌面端对称双列并排，手机端上下堆叠
   * - 启用 3 个：桌面端 1 宽主卡 + 2 并排（或大屏 3 列），无孤立空位
   * - 启用 4 个：桌面端优雅 2×2 网格，手机端单列流式排布
   */
  modules: {
    home: {
      news: true,
      publications: true,
      experiences: true,
      blog: true,
      life: false,
    },
    life: {
      essays: true,
      reading: true,
      uses: true,
      gallery: true,
    },
  },

  /**
   * 首页动态时间线（Recent Updates / News）
   */
  news: [
    {
      date: '2026.12',
      category: 'paper',
      text: {
        en: 'Updated PrivacyGuard (arXiv:2610.16778 v2) with open-source code for device-side PII protection in cloud-based mobile GUI agents.',
        zh: '更新一作论文 PrivacyGuard（arXiv:2610.16778 v2）并开源代码：面向云端移动 GUI Agent 的端侧 PII 隐私保护系统。',
      },
      link: '/publications/',
    },
    {
      date: '2026.10',
      category: 'paper',
      text: {
        en: 'Co-authored paper DRCSW published (Early Access) in IEEE Transactions on Services Computing (TSC).',
        zh: '合作论文 DRCSW 在线发表（Early Access）于 IEEE Transactions on Services Computing (TSC)。',
      },
      link: '/publications/',
    },
    {
      date: '2026.01',
      category: 'paper',
      text: {
        en: 'First-author preprint OneMore released on SSRN (SSRN 6082210) with open-source code.',
        zh: '一作论文 OneMore 预印本上线 SSRN（SSRN 6082210）并开源代码。',
      },
      link: '/publications/',
    },
    {
      date: '2025.12',
      category: 'note',
      text: {
        en: 'Published a reading survey on Agentic AI & EuroSys ’25 cluster/MoE systems.',
        zh: '整理发布 Agentic AI 与 EuroSys ’25 前沿系统论文综述笔记（涵盖 VM 重调度与 MoE 加速）。',
      },
      link: '/blog/agentic-ai-survey/',
    },
    {
      date: '2025.11',
      category: 'note',
      text: {
        en: 'Launched MLSys 2025 deep-dive series covering FlashInfer, DiffServe, FastTree, and KV Cache.',
        zh: '开启 MLSys 2025 论文精读专栏，涵盖 FlashInfer、DiffServe、FastTree 与 KV Cache 压缩。',
      },
      link: '/blog/mlsys-2025/',
    },
    {
      date: '2025.04',
      category: 'paper',
      text: {
        en: 'AIHO officially published in Future Generation Computer Systems (Vol. 165, 107607).',
        zh: '论文 AIHO 正式发表于 Future Generation Computer Systems（Vol. 165, 107607）。',
      },
      link: '/publications/',
    },
    {
      date: '2024.10',
      category: 'paper',
      text: {
        en: 'Published workflow scheduling papers in FGCS (Vol. 159) and JPDC (Vol. 189).',
        zh: '多隐私级工作流调度论文先后发表于 FGCS（Vol. 159）与 JPDC（Vol. 189）。',
      },
      link: '/publications/',
    },
  ] as NewsItem[],

  /**
   * Giscus 评论配置（基于 GitHub Discussions）
   */
  giscus: {
    enabled: true,
    repo: 'betterzian/betterzian.github.io',
    repoId: 'R_kgDOM96mOg',
    category: 'Announcements',
    categoryId: 'DIC_kwDOM96mOs4DM4AE',
    mapping: 'pathname',
  },
} as const;

export type LifeModuleKey = keyof typeof SITE_CONFIG.modules.life;

export function getEnabledLifeModules(): LifeModuleKey[] {
  return (Object.keys(SITE_CONFIG.modules.life) as LifeModuleKey[]).filter(
    (key) => SITE_CONFIG.modules.life[key]
  );
}
