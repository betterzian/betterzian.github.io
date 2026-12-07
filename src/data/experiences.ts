import type { LocalizedText } from '../config/site';

export interface EducationItem {
  school: LocalizedText;
  degree: LocalizedText;
  college: LocalizedText;
  period: LocalizedText;
  location: LocalizedText;
}

export interface ProjectExperience {
  id: string;
  title: LocalizedText;
  role: LocalizedText;
  organization: LocalizedText;
  period: LocalizedText;
  location: LocalizedText;
  tags: string[];
  overview: LocalizedText;
  responsibilities: {
    en: string[];
    zh: string[];
  };
  outcome?: LocalizedText;
  codeUrl?: string;
}

export const EDUCATION: EducationItem[] = [
  {
    school: {
      en: 'Southeast University',
      zh: '东南大学',
    },
    degree: {
      en: 'M.Eng. in Computer Science and Technology',
      zh: '计算机科学与技术 · 工学硕士',
    },
    college: {
      en: 'College of Computer Science and Engineering · KL-CNII (MOE)',
      zh: '计算机科学与工程学院 · 计算机网络和信息集成教育部重点实验室',
    },
    period: {
      en: 'Aug 2021 – Jul 2024',
      zh: '2021.08 – 2024.07',
    },
    location: {
      en: 'Nanjing, China',
      zh: '江苏 · 南京',
    },
  },
  {
    school: {
      en: 'Yangzhou University',
      zh: '扬州大学',
    },
    degree: {
      en: 'B.Eng. in Engineering Management',
      zh: '工程管理 · 工学学士',
    },
    college: {
      en: 'College of Architectural Science and Engineering',
      zh: '建筑科学与工程学院',
    },
    period: {
      en: 'Aug 2016 – Jul 2020',
      zh: '2016.08 – 2020.07',
    },
    location: {
      en: 'Yangzhou, China',
      zh: '江苏 · 扬州',
    },
  },
];

export const EXPERIENCES: ProjectExperience[] = [
  {
    id: 'huawei-cloud-scheduling',
    title: {
      en: 'Terminal Cloud Service Business Feature-Aware Scheduling Technology',
      zh: '终端云服务业务特征感知调度技术',
    },
    role: {
      en: 'Project Lead',
      zh: '项目主要负责人',
    },
    organization: {
      en: 'Huawei Technologies Co., Ltd. × Southeast University',
      zh: '华为技术有限公司 × 东南大学',
    },
    period: {
      en: 'Sep 2022 – 2024',
      zh: '2022.09 – 2024',
    },
    location: {
      en: 'Nanjing, Jiangsu',
      zh: '江苏 · 南京',
    },
    tags: ['Colocation', 'GCN / LSTM', 'Reinforcement Learning', 'SLO'],
    overview: {
      en: 'End-user containerized cloud services exhibit strong tidal effects in resource demand, leaving servers underutilized off-peak. To boost utilization without violating SLOs, short-term ML workloads are colocated on the same nodes.',
      zh: '面向容器化部署的终端云长时在线服务，其资源消耗呈现显著潮汐特征、低谷期利用率偏低。项目通过在同节点混部机器学习等短时离线任务，在严格保障在线 SLO 的前提下提升集群资源利用率。',
    },
    responsibilities: {
      en: [
        'Proposed an automatic path-aware heuristic combining Markov chains and service topology graphs to build state transition matrices and identify microservice call chains under shifting request rates.',
        'Designed a path-aware scale-in/scale-out elasticity algorithm to absorb sudden surges in request traffic.',
        'Combined Graph Convolutional Networks (GCN), LSTM, and Reinforcement Learning to automatically select resource configurations satisfying task SLO constraints.',
      ],
      zh: [
        '提出基于马尔可夫链与拓扑关系图的自动路径感知启发式方法，构建状态转移矩阵并随请求到达率变化动态识别核心调用链。',
        '设计路径感知的弹性扩缩容（Scale-in/Scale-out）算法，有效应对突发流量洪峰。',
        '融合图卷积网络（GCN）、LSTM 时序预测与强化学习算法，自动决策满足业务 SLO 约束的最优资源配额。',
      ],
    },
    outcome: {
      en: 'Nominated / expected for the Huawei Spark Award.',
      zh: '项目成果获华为火花奖提名推荐。',
    },
  },
  {
    id: 'casic-k8s-scheduler',
    title: {
      en: 'Kubernetes Scheduling Algorithm Optimization',
      zh: 'Kubernetes 集群调度算法优化',
    },
    role: {
      en: 'Project Lead',
      zh: '项目主要负责人',
    },
    organization: {
      en: 'CASIC 8511 Research Institute × Southeast University',
      zh: '中国航天科工集团 8511 研究所 × 东南大学',
    },
    period: {
      en: 'Jan 2023 – 2024',
      zh: '2023.01 – 2024',
    },
    location: {
      en: 'Nanjing, Jiangsu',
      zh: '江苏 · 南京',
    },
    tags: ['Kubernetes', 'Cluster Scheduling', 'Vector Bin Packing'],
    overview: {
      en: 'The native Kubernetes scheduler prioritizes load balancing across nodes via scoring plugins, whereas cluster operators often require higher overall multi-dimensional resource packing efficiency.',
      zh: '原生 Kubernetes 调度器默认偏向多节点负载均衡打分，而在高密度集群场景下需要进一步压缩碎片、提高多维资源整体利用率。',
    },
    responsibilities: {
      en: [
        'Analyzed Kubernetes kube-scheduler source code and Scheduling Framework extension points.',
        'Proposed a vector distance-based heuristic scheduling algorithm to align multi-dimensional CPU/memory demands and improve packing utilization.',
        'Coordinated team engineering tasks to implement and benchmark the scheduler extension.',
      ],
      zh: [
        '深入阅读 Kubernetes kube-scheduler 源码，理清调度框架（Scheduling Framework）扩展接口与插件机制。',
        '提出基于多维向量距离的启发式资源打包调度算法，显著降低节点资源碎片、提升集群整体利用率。',
        '统筹团队分工，推进算法在集群环境中的工程实现与基准评测。',
      ],
    },
  },
  {
    id: 'huawei-ip-collision',
    title: {
      en: 'Optimization of Distributed IP Address Collision Prevention Allocation Algorithm',
      zh: '分布式基站 IP 地址防冲突分配算法优化',
    },
    role: {
      en: 'Project Lead',
      zh: '项目主要负责人',
    },
    organization: {
      en: 'Huawei Technologies Co., Ltd. × Southeast University',
      zh: '华为技术有限公司 × 东南大学',
    },
    period: {
      en: 'Sep 2021 – Jun 2022',
      zh: '2021.09 – 2022.06',
    },
    location: {
      en: 'Nanjing, Jiangsu',
      zh: '江苏 · 南京',
    },
    tags: ['Distributed Algorithms', 'Graph Coloring', 'C / Python'],
    overview: {
      en: 'Across regional base stations, user handovers require assigning non-conflicting IP addresses in real time. The project minimizes system-wide IP collision probability while keeping inter-station communication low.',
      zh: '在多基站覆盖区域内，移动用户跨基站切换时需快速分配不重复的 IP 地址。项目旨在极低通信开销下大幅降低全局地址冲突率。',
    },
    responsibilities: {
      en: [
        'Formulated the base-station IP allocation problem mathematically via graph vertex coloring.',
        'Designed a distributed vertex coloring algorithm reducing inter-station messaging rounds and required chromatic count.',
        'Engineered a dedicated IP pool data structure guaranteeing zero collisions during off-peak periods and lowering peak collision probability.',
        'Built Python simulation benchmarks and delivered production-ready C implementation.',
      ],
      zh: [
        '将区域基站 IP 分配问题抽象建模为图论顶点着色问题。',
        '设计分布式顶点着色算法，有效减少基站间通信次数及所需颜色（号段）数量。',
        '构建新型 IP 池数据结构，保障闲时零冲突并大幅降低忙时冲突概率。',
        '使用 Python 搭建仿真验证环境，并交付最终 C 语言核心算法代码。',
      ],
    },
    outcome: {
      en: 'Validated by Huawei on historical base-station traffic from Tianhe District, Guangzhou — cutting IP collision probability from 11% down to 1%.',
      zh: '经华为基于广州天河区历史基站真实数据测试，成功将 IP 地址冲突概率由 11% 降至 1%。',
    },
    codeUrl: 'https://github.com/betterzian/IP',
  },
];

export const SKILLS = {
  en: [
    { group: 'Systems & Infrastructure', items: ['Kubernetes', 'Docker', 'Linux', 'Serverless', 'Cluster Scheduling', 'LLM Serving'] },
    { group: 'Languages & Frameworks', items: ['Python', 'C / C++', 'Go', 'PyTorch', 'Shell', 'TypeScript'] },
    { group: 'Research Methods', items: ['Distributed Algorithms', 'Reinforcement Learning', 'Graph Neural Networks', 'Game Theory', 'Time-Series Forecasting'] },
  ],
  zh: [
    { group: '系统与基础设施', items: ['Kubernetes', 'Docker', 'Linux', 'Serverless', '集群混部调度', '大模型推理系统'] },
    { group: '编程语言与框架', items: ['Python', 'C / C++', 'Go', 'PyTorch', 'Shell', 'TypeScript'] },
    { group: '研究方法论', items: ['分布式算法', '强化学习', '图神经网络 (GNN)', '博弈论建模', '时间序列预测'] },
  ],
};
