import type { LocalizedText } from '../config/site';

export interface Publication {
  id: string;
  title: string;
  authors: Array<{ name: string; self?: boolean; mentor?: boolean }>;
  category: 'journals' | 'manuscripts' | 'conferences';
  year: number;
  date: string;
  venue: string;
  venueShort: string;
  paperUrl?: string;
  codeUrl?: string;
  slidesUrl?: string;
  featured?: boolean;
  abstract: string;
  summaryZh: string;
  bibtex?: string;
  tags: string[];
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'onemore-colocation-2024',
    title: 'OneMore: Task Colocation Scheduling in Heterogeneous Clusters',
    authors: [
      { name: 'Zian Yuan', self: true },
      { name: 'Shuang Wang', mentor: true },
      { name: 'Xin Li' },
      { name: 'Jinquan Zhang' },
      { name: 'Xiaoping Li', mentor: true },
    ],
    category: 'manuscripts',
    year: 2024,
    date: '2024-10',
    venue: 'Prepared Manuscript',
    venueShort: 'Manuscript',
    codeUrl: 'https://github.com/betterzian/OneMore',
    featured: true,
    tags: ['Colocation', 'Cluster Scheduling', 'Heterogeneous Clusters'],
    abstract:
      'The increasing deployment of online tasks to handle user requests faces fluctuating resource requirements, leading to underutilization. To address this, offline tasks are deployed on the same servers as online tasks, known as colocation. How to schedule these tasks to suitable resources is difficult. Additionally, when servers lack resources, any running offline tasks will be terminated, resulting in the used resources being wasted. In this paper, the OneMore algorithm is proposed to improve resource utilization, including the resource shaping algorithm which smooths online task resource fluctuations by processing offline tasks to reduce waste and the double gated greedy state value algorithm which seeks to optimize the placement of offline tasks on servers. Through an analysis of variance, the performance of parameters on the algorithm is evaluated. By comparing OneMore to six baseline algorithms across numerous instances, the experimental results demonstrate consistent superiority.',
    summaryZh:
      '针对在线业务潮汐波动导致的集群资源利用率低下与离线任务被驱逐浪费问题，提出 OneMore 异构集群混部调度算法，包含平滑在线波动的资源塑形算法与双门控贪心状态值放置策略。',
    bibtex: `@misc{yuan2024onemore,
  title={OneMore: Task Colocation Scheduling in Heterogeneous Clusters},
  author={Yuan, Zian and Wang, Shuang and Li, Xin and Zhang, Jinquan and Li, Xiaoping},
  year={2024},
  note={Prepared manuscript, code available at https://github.com/betterzian/OneMore}
}`,
  },
  {
    id: 'pamc-serverless-2024',
    title: 'PAMC: Path-Aware Memory Configuration for Dynamic Function Chains',
    authors: [
      { name: 'Jinquan Zhang' },
      { name: 'Zian Yuan', self: true },
      { name: 'Xiaoping Li', mentor: true },
      { name: 'Yamin Lei' },
      { name: 'Long Chen', mentor: true },
    ],
    category: 'manuscripts',
    year: 2024,
    date: '2024-10',
    venue: 'Prepared Manuscript',
    venueShort: 'Manuscript',
    featured: true,
    tags: ['Serverless', 'Reinforcement Learning', 'SLO'],
    abstract:
      'Serverless applications based on microservices commonly comprise many loosely coupled functions. Each request in these applications triggers a function chain, the structure of which is a graph and may be dynamic due to the existence of conditional branches. Each function in the chain has multiple memory configurations, and the configuration space grows exponentially as the length of the chain increases. This paper studies the memory configuration problem for dynamic function chains to minimize costs while meeting service level objectives. The proposed PAMC algorithm utilizes a recurrent neural network to track the invocation paths of function chains, employs reinforcement learning to choose memory configurations, and incorporates a two-stage feedback controller to meet SLO constraints.',
    summaryZh:
      '面向含条件分支的动态 Serverless 函数链内存配置难题，结合 RNN 追踪调用路径、强化学习选择内存规格与两阶段反馈控制器，在满足 SLO 约束下显著降低成本。',
    bibtex: `@misc{zhang2024pamc,
  title={PAMC: Path-Aware Memory Configuration for Dynamic Function Chains},
  author={Zhang, Jinquan and Yuan, Zian and Li, Xiaoping and Lei, Yamin and Chen, Long},
  year={2024},
  note={Prepared manuscript}
}`,
  },
  {
    id: 'makespan-fgcs-2024',
    title: 'Makespan minimization for workflows with multiple privacy levels',
    authors: [
      { name: 'Shuang Wang', mentor: true },
      { name: 'Jiawen Wu' },
      { name: 'Zian Yuan', self: true },
      { name: 'An Gao' },
      { name: 'Weitong Tony Chen' },
    ],
    category: 'journals',
    year: 2024,
    date: '2024-10',
    venue: 'Future Generation Computer Systems (Elsevier), Vol. 159, pp. 39–50',
    venueShort: 'FGCS 2024',
    paperUrl: 'https://www.sciencedirect.com/science/article/abs/pii/S0167739X24002115',
    featured: true,
    tags: ['Workflow Scheduling', 'Privacy', 'Cloud-Edge'],
    abstract:
      'In service computing scenarios with complex cloud, edge, and local hierarchies, tasks within a workflow carry diverse privacy constraints and bandwidth limitations. This paper proposes a privacy-preserving workflow scheduling algorithm based on clustering (PWCSA) to minimize workflow makespan under limited bandwidth. Multiple tasks of different privacy levels are clustered into a unified task pipeline to reduce data transmission overhead, consistently outperforming state-of-the-art baselines across five workflow types.',
    summaryZh:
      '面向云-边-端多隐私级别工作流在受限带宽下的完工时间最小化问题，提出基于聚类的隐私保护调度算法 PWCSA，有效降低跨层传输开销。',
    bibtex: `@article{wang2024makespan,
  title={Makespan minimization for workflows with multiple privacy levels},
  author={Wang, Shuang and Wu, Jiawen and Yuan, Zian and Gao, An and Chen, Weitong Tony},
  journal={Future Generation Computer Systems},
  volume={159},
  pages={39--50},
  year={2024},
  publisher={Elsevier}
}`,
  },
  {
    id: 'aiho-ssrn-2024',
    title: 'Aiho: Enhancing Task Offloading and Reducing Latency in Serverless Multi-Edge-To-Cloud Systems',
    authors: [
      { name: 'Xin Li' },
      { name: 'Long Chen', mentor: true },
      { name: 'Zian Yuan', self: true },
      { name: 'Guangrui Liu' },
    ],
    category: 'journals',
    year: 2024,
    date: '2024-10',
    venue: 'Available at SSRN 4740475',
    venueShort: 'SSRN 2024',
    paperUrl: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4740475',
    featured: false,
    tags: ['Serverless', 'Edge Computing', 'Task Offloading'],
    abstract:
      'Serverless edge computing brings fine-grained tasks, fast cold-start requirements, and strict latency targets. We propose AIHO (Average latency constrained Independent task Hybrid Offloading) within a serverless three-layer multi-edge-to-cloud framework, integrating offloading decisions, task sorting, multi-hop path selection, and function replacement to significantly reduce average latency and improve horizontal edge collaboration.',
    summaryZh:
      '提出面向多边缘-云 Serverless 架构的混合卸载算法 AIHO，通过边缘多跳协作、任务排序、路径选择与函数替换机制显著降低平均延迟。',
    bibtex: `@article{li4740475aiho,
  title={Aiho: Enhancing Task Offloading and Reducing Latency in Serverless Multi-Edge-To-Cloud Systems},
  author={Li, Xin and Chen, Long and Yuan, Zian and Liu, Guangrui},
  journal={Available at SSRN 4740475},
  year={2024}
}`,
  },
  {
    id: 'cloud-edge-end-jpdc-2024',
    title: 'Cloud-edge-end workflow scheduling with multiple privacy levels',
    authors: [
      { name: 'Shuang Wang', mentor: true },
      { name: 'Zian Yuan', self: true },
      { name: 'Xiaodong Zhang' },
      { name: 'Jiawen Wu' },
      { name: 'Yamin Wang' },
    ],
    category: 'journals',
    year: 2024,
    date: '2024-07',
    venue: 'Journal of Parallel and Distributed Computing (Elsevier), Vol. 189, 104882',
    venueShort: 'JPDC 2024',
    paperUrl: 'https://www.sciencedirect.com/science/article/abs/pii/S0743731524000467',
    featured: true,
    tags: ['Cloud-Edge-End', 'Workflow Scheduling', 'Privacy'],
    abstract:
      'Addresses multi-privacy-level workflow scheduling across heterogeneous cloud, edge, and end-device tiers. Designs privacy-aware offloading and resource allocation strategies balancing execution efficiency and strict task confidentiality constraints across distributed hierarchies.',
    summaryZh:
      '研究云-边-端三层异构架构下的多隐私级工作流调度机制，兼顾任务隐私隔离约束与端到端执行效率，发表于 Elsevier 期刊 JPDC。',
    bibtex: `@article{wang2024cloud,
  title={Cloud-edge-end workflow scheduling with multiple privacy levels},
  author={Wang, Shuang and Yuan, Zian and Zhang, Xiaodong and Wu, Jiawen and Wang, Yamin},
  journal={Journal of Parallel and Distributed Computing},
  volume={189},
  pages={104882},
  year={2024},
  publisher={Elsevier}
}`,
  },
];

export const PUB_CATEGORY_LABELS: Record<Publication['category'], LocalizedText> = {
  journals: { en: 'Journal Articles', zh: '期刊论文' },
  manuscripts: { en: 'Prepared Manuscripts', zh: '在研 / 手稿' },
  conferences: { en: 'Conference Papers', zh: '会议论文' },
};
