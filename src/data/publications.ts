import type { LocalizedText } from '../config/site';

export interface Publication {
  id: string;
  citeKey: string;
  title: string;
  authors: Array<{ name: string; self?: boolean; mentor?: boolean; corresponding?: boolean }>;
  category: 'journals' | 'manuscripts' | 'conferences';
  year: number;
  date: string;
  venue: string;
  venueShort: string;
  doi?: string;
  issn?: string;
  paperUrl?: string;
  codeUrl?: string;
  slidesUrl?: string;
  featured?: boolean;
  abstract: string;
  summaryZh: string;
  bibtex: string;
  tags: string[];
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'privacyguard-arxiv-2026',
    citeKey: 'yuan2026privacyguard',
    title: 'PrivacyGuard: Source-Linked Sanitization and Locally Resolvable PII References for Cloud GUI Agents',
    authors: [
      { name: 'Zian Yuan', self: true },
      { name: 'Wei Li', corresponding: true },
    ],
    category: 'manuscripts',
    year: 2026,
    date: '2026-10',
    venue: 'arXiv:2610.16778 [cs.CR] (Preprint), 2026',
    venueShort: 'arXiv 2026',
    doi: '10.48550/arXiv.2610.16778',
    paperUrl: 'https://arxiv.org/abs/2610.16778',
    codeUrl: 'https://github.com/betterzian/PrivacyGuard',
    featured: true,
    tags: ['GUI Agents', 'PII Privacy', 'Source-Linked Sanitization', 'Android'],
    abstract:
      'Cloud graphical user interface (GUI) agents send instructions and screenshots to remote planners, exposing personally identifiable information (PII). Existing placeholder defenses mask detected spans and reuse exact strings. Fragmented or changed forms can expose PII or break entity continuity across turns. PrivacyGuard addresses this private reference problem with source-linked sanitization (SAN) and a structured reference lifecycle (REF). SAN reconstructs fragmented or overlapping evidence and rewrites the complete source extent. REF links changed appearances to session entities and supports locally resolvable references without returning raw values to the upload path. In five-turn sessions scored against common gold, PrivacyGuard reduces audited source-value leakage by 33.55%–82.60% relative to the closest prior full-pipeline system in all four reader–language combinations. REF raises strict cross-form continuity from 0.04 under exact-value reuse to 0.81. In reference-required Android tasks, verified completion rises from 8/30 and 7/30 to 17/30 and 20/30. On AndroidLab, PrivacyGuard achieves the highest or tied-highest task-success point estimate among protection pipelines for all four planners. On PrivScreen, it reduces fixed-reader field exposure by 62.72%–62.84% relative to the same baseline. PrivacyGuard lowers upload exposure while preserving a locally resolvable task path.',
    summaryZh:
      '第一作者论文（arXiv:2610.16778，代码已开源）：面向云端 GUI Agent 交互中的个人隐私信息（PII）泄露问题，提出本地优先中间件 PrivacyGuard，融合源关联脱敏（SAN）与结构化引用生命周期（REF），在多轮会话中显著降低源值泄露（33.55%–82.60%），将跨形态实体连续性从 0.04 提升至 0.81，并在 AndroidLab、PrivScreen 与真机（Xiaomi 12S）上验证了任务可用性与低延迟端侧部署可行性。',
    bibtex: `@misc{yuan2026privacyguard,
  title={PrivacyGuard: Source-Linked Sanitization and Locally Resolvable PII References for Cloud GUI Agents},
  author={Yuan, Zian and Li, Wei},
  year={2026},
  eprint={2610.16778},
  archivePrefix={arXiv},
  primaryClass={cs.CR},
  doi={10.48550/arXiv.2610.16778},
  url={https://arxiv.org/abs/2610.16778},
  note={Code available at https://github.com/betterzian/PrivacyGuard}
}`,
  },
  {
    id: 'drcsw-tsc-2026',
    citeKey: 'zhang2026drcsw',
    title: 'DRCSW: Serverless Resource Configuration for Workflows With Uncertainty Using Reinforcement Learning and Feedback Control',
    authors: [
      { name: 'Jinquan Zhang' },
      { name: 'Zian Yuan', self: true },
      { name: 'Yamin Lei' },
      { name: 'Yibo Li' },
      { name: 'Long Chen', mentor: true },
      { name: 'Xiaoping Li', mentor: true },
    ],
    category: 'journals',
    year: 2026,
    date: '2026-01',
    venue: 'IEEE Transactions on Services Computing (Early Access), 2026 (CCF-A)',
    venueShort: 'IEEE TSC 2026',
    doi: '10.1109/TSC.2026.3746319',
    issn: '1939-1374',
    paperUrl: 'https://doi.org/10.1109/TSC.2026.3746319',
    featured: true,
    tags: ['Serverless', 'Reinforcement Learning', 'Feedback Control', 'SLO'],
    abstract:
      'Serverless workflow applications often involve conditional branches whose execution paths are revealed progressively at runtime, while per-function memory configurations form an exponentially growing search space. DRCSW (evolved from our earlier PAMC manuscript) tracks uncertain invocation paths online, employs reinforcement learning to optimize cost-aware per-function resource configurations, and integrates a two-stage feedback controller to strictly bound end-to-end SLO violation rates.',
    summaryZh:
      '原 PAMC 工作的正式期刊版本，发表于 CCF-A 期刊 IEEE TSC：针对含不确定条件分支的 Serverless 工作流，融合强化学习与两阶段反馈控制实现在线资源配置，在满足端到端 SLO 违约率约束下显著降低运行成本。',
    bibtex: `@article{zhang2026drcsw,
  title={DRCSW: Serverless Resource Configuration for Workflows With Uncertainty Using Reinforcement Learning and Feedback Control},
  author={Zhang, Jinquan and Yuan, Zian and Lei, Yamin and Li, Yibo and Chen, Long and Li, Xiaoping},
  journal={IEEE Transactions on Services Computing},
  year={2026},
  issn={1939-1374},
  doi={10.1109/TSC.2026.3746319},
  url={https://doi.org/10.1109/TSC.2026.3746319},
  publisher={IEEE},
  note={Early Access}
}`,
  },
  {
    id: 'onemore-ssrn-2026',
    citeKey: 'yuan2026onemore',
    title: 'OneMore: A Plug-in Scheduler for Efficient Resource Utilization in Task Colocation on Heterogeneous Clusters',
    authors: [
      { name: 'Zian Yuan', self: true },
      { name: 'Shuang Wang', mentor: true },
      { name: 'Xin Li' },
      { name: 'Jinquan Zhang' },
      { name: 'Xiaoping Li', mentor: true },
    ],
    category: 'manuscripts',
    year: 2026,
    date: '2026-01',
    venue: 'Available at SSRN 6082210 (Preprint), 2026',
    venueShort: 'SSRN 2026',
    paperUrl: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6082210',
    codeUrl: 'https://github.com/betterzian/OneMore',
    featured: true,
    tags: ['Colocation', 'Cluster Scheduling', 'Heterogeneous Clusters'],
    abstract:
      'The increasing deployment of online tasks to handle user requests faces fluctuating resource requirements, leading to underutilization. To address this, offline tasks are colocated on the same servers as online tasks, where server resource shortages can trigger offline task evictions and waste prior computation. We propose OneMore, a plug-in colocation scheduler incorporating a resource shaping algorithm that smooths online fluctuations and a double-gated greedy state value algorithm optimizing offline task placement across heterogeneous clusters. Extensive evaluations and ANOVA parameter analyses across six baselines demonstrate consistent improvements in utilization and waste reduction.',
    summaryZh:
      '第一作者论文（已上线 SSRN 6082210 并开源代码）：面向在线业务潮汐波动引起的集群低利用率与离线任务被驱逐浪费问题，提出插件式异构集群混部调度器 OneMore，融合资源塑形与双门控贪心状态值放置策略。',
    bibtex: `@article{yuan2026onemore,
  title={OneMore: A Plug-in Scheduler for Efficient Resource Utilization in Task Colocation on Heterogeneous Clusters},
  author={Yuan, Zian and Wang, Shuang and Li, Xin and Zhang, Jinquan and Li, Xiaoping},
  journal={Available at SSRN 6082210},
  year={2026},
  url={https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6082210},
  note={Preprint; code available at https://github.com/betterzian/OneMore}
}`,
  },
  {
    id: 'aiho-fgcs-2025',
    citeKey: 'li2025aiho',
    title: 'AIHO: Enhancing task offloading and reducing latency in serverless multi-edge-to-cloud systems',
    authors: [
      { name: 'Xin Li' },
      { name: 'Long Chen', mentor: true },
      { name: 'Zian Yuan', self: true },
      { name: 'Guangrui Liu' },
    ],
    category: 'journals',
    year: 2025,
    date: '2025-04',
    venue: 'Future Generation Computer Systems (Elsevier), Vol. 165, 107607, 2025',
    venueShort: 'FGCS 2025',
    doi: '10.1016/j.future.2024.107607',
    issn: '0167-739X',
    paperUrl: 'https://doi.org/10.1016/j.future.2024.107607',
    featured: true,
    tags: ['Serverless', 'Edge Computing', 'Task Offloading'],
    abstract:
      'Serverless edge computing provides a lightweight, scalable paradigm for fine-grained tasks with strict latency targets. We propose AIHO (Average latency constrained Independent task Hybrid Offloading) within a serverless three-layer multi-edge-to-cloud framework, integrating four components: offloading decision, task sorting, multi-hop path selection, and function replacement. By enabling horizontal multi-hop collaboration among edge nodes, AIHO significantly lowers average latency and improves resource efficiency over baseline offloading algorithms.',
    summaryZh:
      '发表于 Future Generation Computer Systems（Vol. 165, 2025）：提出面向三层多边缘-云 Serverless 架构的混合卸载算法 AIHO，通过边缘多跳横向协作、任务排序、路径选择与函数替换机制显著降低平均延迟。',
    bibtex: `@article{li2025aiho,
  title={AIHO: Enhancing task offloading and reducing latency in serverless multi-edge-to-cloud systems},
  author={Li, Xin and Chen, Long and Yuan, Zian and Liu, Guangrui},
  journal={Future Generation Computer Systems},
  volume={165},
  pages={107607},
  year={2025},
  issn={0167-739X},
  doi={10.1016/j.future.2024.107607},
  url={https://doi.org/10.1016/j.future.2024.107607},
  publisher={Elsevier}
}`,
  },
  {
    id: 'makespan-fgcs-2024',
    citeKey: 'wang2024makespan',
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
    venue: 'Future Generation Computer Systems (Elsevier), Vol. 159, pp. 39–50, 2024',
    venueShort: 'FGCS 2024',
    doi: '10.1016/j.future.2024.05.002',
    issn: '0167-739X',
    paperUrl: 'https://doi.org/10.1016/j.future.2024.05.002',
    featured: true,
    tags: ['Workflow Scheduling', 'Privacy', 'Cloud-Edge'],
    abstract:
      'In hierarchical cloud-edge-local service computing environments, tasks within a workflow exhibit distinct privacy requirements under constrained network bandwidth. We propose a privacy-preserving workflow scheduling algorithm based on clustering (PWCSA) that clusters multi-privacy tasks into unified task pipelines to reduce cross-tier data transfer times and minimize workflow makespan. Evaluations across five workflow topologies and ANOVA parameter calibration confirm consistent superiority over state-of-the-art baselines.',
    summaryZh:
      '发表于 Future Generation Computer Systems（Vol. 159, 2024）：面向云-边-端多隐私级别工作流在受限带宽下的完工时间最小化问题，提出基于聚类的隐私保护调度算法 PWCSA，有效降低跨层传输开销。',
    bibtex: `@article{wang2024makespan,
  title={Makespan minimization for workflows with multiple privacy levels},
  author={Wang, Shuang and Wu, Jiawen and Yuan, Zian and Gao, An and Chen, Weitong Tony},
  journal={Future Generation Computer Systems},
  volume={159},
  pages={39--50},
  year={2024},
  issn={0167-739X},
  doi={10.1016/j.future.2024.05.002},
  url={https://doi.org/10.1016/j.future.2024.05.002},
  publisher={Elsevier}
}`,
  },
  {
    id: 'cloud-edge-end-jpdc-2024',
    citeKey: 'wang2024cloud',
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
    venue: 'Journal of Parallel and Distributed Computing (Elsevier), Vol. 189, 104882, 2024',
    venueShort: 'JPDC 2024',
    doi: '10.1016/j.jpdc.2024.104882',
    issn: '0743-7315',
    paperUrl: 'https://doi.org/10.1016/j.jpdc.2024.104882',
    featured: true,
    tags: ['Cloud-Edge-End', 'Workflow Scheduling', 'Privacy'],
    abstract:
      'Addresses multi-privacy-level workflow scheduling across heterogeneous cloud, edge, and end-device tiers. Designs privacy-aware offloading and resource allocation strategies that enforce strict confidentiality constraints while optimizing end-to-end execution performance across distributed computing layers.',
    summaryZh:
      '发表于 Journal of Parallel and Distributed Computing（Vol. 189, 2024）：研究云-边-端三层异构架构下的多隐私级工作流调度机制，兼顾任务隐私隔离约束与端到端执行效率。',
    bibtex: `@article{wang2024cloud,
  title={Cloud-edge-end workflow scheduling with multiple privacy levels},
  author={Wang, Shuang and Yuan, Zian and Zhang, Xiaodong and Wu, Jiawen and Wang, Yamin},
  journal={Journal of Parallel and Distributed Computing},
  volume={189},
  pages={104882},
  year={2024},
  issn={0743-7315},
  doi={10.1016/j.jpdc.2024.104882},
  url={https://doi.org/10.1016/j.jpdc.2024.104882},
  publisher={Elsevier}
}`,
  },
];

export const PUB_CATEGORY_LABELS: Record<Publication['category'], LocalizedText> = {
  journals: { en: 'Journal Articles', zh: '期刊论文' },
  manuscripts: { en: 'Preprints', zh: '预印本' },
  conferences: { en: 'Conference Papers', zh: '会议论文' },
};

export function getAllBibtex(): string {
  return PUBLICATIONS.map((p) => p.bibtex).join('\n\n');
}
