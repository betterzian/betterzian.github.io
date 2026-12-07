import type { LocalizedText } from '../config/site';

export interface ReadingItem {
  title: string;
  author: string;
  category: 'book' | 'paper' | 'article';
  status: 'reading' | 'finished' | 'recommended';
  year: string;
  note: LocalizedText;
  url?: string;
}

export interface UsesCategory {
  id: string;
  title: LocalizedText;
  items: Array<{
    name: string;
    detail: LocalizedText;
    tag?: string;
  }>;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: LocalizedText;
  caption: LocalizedText;
  location: LocalizedText;
  date: string;
}

export const READING_LIST: ReadingItem[] = [
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'book',
    status: 'recommended',
    year: '2025',
    note: {
      en: 'A timeless reference for thinking clearly about replication, partitioning, consensus, and the hidden trade-offs behind distributed systems.',
      zh: '分布式系统领域的常青之作，把复制、分区、共识与系统权衡讲得极其通透，隔段时间翻阅仍有新启发。',
    },
  },
  {
    title: 'Systems Performance: Enterprise and the Cloud',
    author: 'Brendan Gregg',
    category: 'book',
    status: 'reading',
    year: '2025',
    note: {
      en: 'Sharpening observability intuition around CPU scheduling, memory hierarchy, and tail-latency bottlenecks in colocated clusters.',
      zh: '系统性能观测与调优宝典，帮助建立面向 CPU 调度、内存层级与混部尾延迟瓶颈的第一性原理直觉。',
    },
  },
  {
    title: 'Algorithmic Game Theory',
    author: 'Noam Nisan et al.',
    category: 'book',
    status: 'finished',
    year: '2024',
    note: {
      en: 'Bridges mathematical game theory and resource allocation — especially insightful for potential games and decentralized scheduling.',
      zh: '将博弈论与计算机资源分配连接起来的经典教材，对势博弈与去中心化调度建模很有启发。',
    },
  },
  {
    title: 'The Elements of Typographic Style',
    author: 'Robert Bringhurst',
    category: 'book',
    status: 'recommended',
    year: '2025',
    note: {
      en: 'A quiet reminder that good visual hierarchy and rhythm serve the reader, whether in an academic paper or a personal website.',
      zh: '提醒我们克制的层级、留白与节奏感是服务于阅读本身的，写论文与做网页皆是如此。',
    },
  },
];

export const USES_TOOLBOX: UsesCategory[] = [
  {
    id: 'research',
    title: { en: 'Research & Reading', zh: '科研与论文阅读' },
    items: [
      {
        name: 'Zotero + Markdown',
        detail: {
          en: 'Literature management paired with plain Markdown reading notes synced right into this blog.',
          zh: 'Zotero 管理文献与 BibTeX，搭配纯 Markdown 精读笔记并同步整理到本站博客。',
        },
        tag: 'Papers',
      },
      {
        name: 'LaTeX / Overleaf',
        detail: {
          en: 'Manuscript authoring, algorithmic proofs, and clean vector figures.',
          zh: '论文排版、公式推导与矢量实验图绘制。',
        },
        tag: 'Writing',
      },
    ],
  },
  {
    id: 'dev',
    title: { en: 'Development & Systems', zh: '开发与实验环境' },
    items: [
      {
        name: 'VS Code / Neovim + tmux',
        detail: {
          en: 'Remote SSH workflow over Linux GPU & Kubernetes clusters with persistent sessions.',
          zh: '远程 SSH 连接 Linux 集群与 Kubernetes 实验节点，配合 tmux 保持长时实验会话。',
        },
        tag: 'Editor',
      },
      {
        name: 'Python / PyTorch / Go',
        detail: {
          en: 'Simulation modeling, RL/GNN scheduling prototypes, and Kubernetes scheduler extensions.',
          zh: '算法仿真、RL/GNN 调度原型实验以及 Kubernetes 调度器扩展开发。',
        },
        tag: 'Stack',
      },
    ],
  },
  {
    id: 'daily',
    title: { en: 'Writing & Everyday Flow', zh: '日常记录与效率' },
    items: [
      {
        name: 'Astro + GitHub Pages',
        detail: {
          en: 'Powers this personal homepage — zero runtime bloat, fast static builds, and pure Markdown authoring.',
          zh: '驱动本站的轻量静态架构：日常只需写 Markdown，提交即通过 GitHub Actions 自动部署。',
        },
        tag: 'Web',
      },
      {
        name: 'Paper Notebook & Fountain Pen',
        detail: {
          en: 'Sketching system topologies, proof ideas, and weekly reflections away from notifications.',
          zh: '远离消息打扰，用纸笔勾勒系统拓扑、推导思路与每周复盘。',
        },
        tag: 'Analog',
      },
    ],
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'nanjing-autumn',
    src: '/images/garden/nanjing-autumn.jpg',
    title: { en: 'Golden Ginkgo Walk', zh: '金秋银杏小径' },
    caption: {
      en: 'Late autumn afternoon light along a quiet stone avenue — a favorite season for slow walks and thinking.',
      zh: '深秋午后洒满银杏叶的安静石板路，最适合放空与慢慢散步的季节。（示范样图，可替换为你的实拍）',
    },
    location: { en: 'Nanjing', zh: '南京' },
    date: '2025.11',
  },
  {
    id: 'desk-study',
    src: '/images/garden/desk-study.jpg',
    title: { en: 'Morning Study Corner', zh: '晨光书桌一隅' },
    caption: {
      en: 'Warm window light, coffee, an open notebook, and a stack of systems books before starting the day.',
      zh: '清晨窗边光影、一杯手冲与摊开的笔记本，一天深度阅读的起点。（示范样图，可替换为你的实拍）',
    },
    location: { en: 'Desk', zh: '书桌' },
    date: '2025.10',
  },
  {
    id: 'architecture-light',
    src: '/images/garden/architecture-light.jpg',
    title: { en: 'Shadows & Courtyard', zh: '庭院光影几何' },
    caption: {
      en: 'Clean architectural lines and afternoon shadows — appreciating stillness and visual balance.',
      zh: '午后斜阳在暖石墙面切出的干净光影，喜欢这种安静克制的空间感。（示范样图，可替换为你的实拍）',
    },
    location: { en: 'Courtyard', zh: '庭院' },
    date: '2025.09',
  },
];
