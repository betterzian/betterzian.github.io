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
    monogram: 'Z',
    title: {
      en: 'Zian Yuan',
      zh: 'Zian Yuan · 数字花园', // TODO: 可在此替换为你的中文站点名
    },
    tagline: {
      en: 'Systems Research, Engineering & Digital Garden',
      zh: '计算机系统研究、工程实践与个人数字花园',
    },
    description: {
      en: 'Personal homepage of Zian Yuan — Computer Science researcher working on cluster colocation, serverless scheduling, and LLM serving systems.',
      zh: 'Zian Yuan 的个人主页——专注集群混部调度、Serverless 与大模型推理系统，记录论文发表、工程实践与技术生活随笔。',
    },
  },

  /**
   * 个人资料总控配置（中英双语）
   * 修改此处即可同步更新首页、关于区、页脚与在线简历（CV）页面。
   */
  profile: {
    name: {
      en: 'Zian Yuan',
      zh: 'Zian Yuan', // TODO: 如有需要，可改为你的中文姓名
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
      en: 'Exploring cluster colocation, Kubernetes scheduling, serverless function chains, and LLM serving systems — while tending a quiet corner for essays, books, and tools.',
      zh: '探索异构集群混部、Kubernetes 调度、Serverless 函数链与大模型推理服务；也在这里留出一片安静角落，记录随笔、书单与效率工具。',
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
    email: 'zian-yuan@seu.edu.cn',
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
        'Cluster Colocation & Resource Scheduling',
        'Serverless & Cloud-Edge-End Computing',
        'LLM Inference & Diffusion Serving (MLSys)',
        'Reinforcement Learning & Graph Neural Networks',
        'Distributed Algorithms & Game Theory',
      ],
      zh: [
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
   * - 启用 4 个：桌面端优雅 2×2 编辑网格，手机端单列流式排布
   */
  modules: {
    home: {
      news: true,
      publications: true,
      experiences: true,
      blog: true,
      garden: true,
    },
    garden: {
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
      date: '2025.12',
      category: 'note',
      text: {
        en: 'Published a comprehensive reading survey on Agentic AI & EuroSys ’25 cluster/MoE systems.',
        zh: '整理发布 Agentic AI 与 EuroSys ’25 前沿系统论文综述笔记（涵盖 VM 重调度与 MoE 加速）。',
      },
      link: '/blog/agentic-ai-survey/',
    },
    {
      date: '2025.11',
      category: 'note',
      text: {
        en: 'Launched MLSys 2025 deep-dive series covering FlashInfer, DiffServe, FastTree, and KV Cache compression.',
        zh: '开启 MLSys 2025 论文精读专栏，涵盖 FlashInfer、DiffServe、FastTree 与 KV Cache 压缩。',
      },
      link: '/blog/mlsys-2025/',
    },
    {
      date: '2024.10',
      category: 'paper',
      text: {
        en: 'Paper "Makespan minimization for workflows with multiple privacy levels" published in FGCS (Elsevier).',
        zh: '论文《Makespan minimization for workflows with multiple privacy levels》发表于 Future Generation Computer Systems。',
      },
      link: '/publications/',
    },
    {
      date: '2024.10',
      category: 'paper',
      text: {
        en: 'Released OneMore open-source implementation for heterogeneous cluster colocation scheduling.',
        zh: '开源异构集群混部调度算法 OneMore 代码实现，并完成 PAMC 动态函数链内存配置研究。',
      },
      link: 'https://github.com/betterzian/OneMore',
    },
    {
      date: '2024.07',
      category: 'paper',
      text: {
        en: 'Paper "Cloud-edge-end workflow scheduling with multiple privacy levels" published in JPDC (Elsevier).',
        zh: '论文《Cloud-edge-end workflow scheduling with multiple privacy levels》发表于 Journal of Parallel and Distributed Computing。',
      },
      link: '/publications/',
    },
  ] as NewsItem[],

  /**
   * Giscus 评论配置（基于 GitHub Discussions）
   * 开启步骤：
   * 1. 在 GitHub 仓库 Settings -> General 中开启 Discussions
   * 2. 前往 https://giscus.app 获取 repoId 与 categoryId
   * 3. 填入下方并将 enabled 改为 true 即可自动生效（已内置深浅色与中英文同步）
   */
  giscus: {
    enabled: false,
    repo: 'betterzian/betterzian.github.io',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
  },
} as const;

export type GardenModuleKey = keyof typeof SITE_CONFIG.modules.garden;

export function getEnabledGardenModules(): GardenModuleKey[] {
  return (Object.keys(SITE_CONFIG.modules.garden) as GardenModuleKey[]).filter(
    (key) => SITE_CONFIG.modules.garden[key]
  );
}
