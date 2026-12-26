// Research topics shown as filter tabs on /research, in display order. A topic
// only appears once at least one paper or publication carries its tag. Tags are
// URL-safe slugs (?topic=embodied-ai); labels are the displayed text.
const TOPIC_ORDER = [
  { tag: 'rl-post-training', label: 'RL & Post-Training' },
  { tag: 'embodied-ai', label: 'Embodied AI' },
  // Only papers and publications contribute to the bibliography filters.
  { tag: 'graph-ml', label: 'Graph ML' },
  { tag: 'probabilistic-ml', label: 'Probabilistic ML' },
  { tag: 'batteries', label: 'Batteries' },
  { tag: 'misc', label: 'Miscellaneous' },
]

export const scgrtBlogUrl = 'https://medium.com/stanford-cs224w/predicting-single-cell-perturbation-responses-across-contexts-with-graph-guided-residual-transfer-f5859fcf6f99'
export const scgrtProjectLinks = [
  { label: 'code', href: 'https://github.com/siddharthaphale/scGRT' },
  { label: 'poster', href: '/projects/scgrt/poster-scgrt.pdf' },
]

export const scgrtPaper = {
  id: 'scgrt',
  title: 'scGRT: Few-Shot Graph Residual Transfer for Cross-Context Cell Perturbation Prediction',
  authors: [
    { name: 'Siddharth Aphale', me: true },
    { name: 'Jhankar Saxena' },
    { name: 'Joyce Lu' },
  ],
  venue: 'In preparation',
  year: 2026,
  tags: ['graph-ml'],
  links: [...scgrtProjectLinks, { label: 'blog', href: scgrtBlogUrl }],
}

export const papers = [
  {
    // Same work as the arXiv preprint "Good Rankers, Bad Objectives: Bilinear
    // Contrastive Critics under Expressive Policy Search", retitled for the
    // PTA workshop. The id is kept because the research map links to it.
    id: 'contrastive-critic-limits',
    title:
      'Goal Retrieval versus Action-Value Ordering: Contrastive Critics under Best-of-K Selection',
    thumb: '/blog/assets/contrastive-critic-limits/action-selection.svg',
    alt: 'The critic’s highest-scoring action ends farther from the goal than the highest-value action. Dashed lines show the remaining distance after each move.',
    paperUrl: 'https://openreview.net/forum?id=GvQygWeOsY',
    authors: [{ name: 'Ayushman Singh' }, { name: 'Siddharth Aphale', me: true }],
    venue: 'From Pretrained Representations to Acting Agents',
    workshop: { conference: 'NeurIPS', acronym: 'PTA' },
    year: 2026,
    tags: ['rl-post-training', 'embodied-ai'],
    selected: 3,
    takeaway: 'Pretrained goal-conditioned representations can excel at goal retrieval yet misrank candidate actions. We evaluate action ordering directly at deployment.',
    blurb:
      'Contrastive critics that retrieve goals almost perfectly can still misorder the actions a policy proposes; value supervision, not architecture, is what fixes the ranking.',
    links: [
      { label: 'code', href: 'https://github.com/siddharthaphale/crl-ordering' },
      { label: 'arXiv', href: 'https://arxiv.org/abs/2607.27422' },
      { label: 'poster', href: '/blog/assets/contrastive-critic-limits/poster-crl-ordering.pdf' },
      { label: 'blog', href: '/blog/2026/goal-retrieval-vs-action-ordering' },
    ],
  },
  {
    id: 'scout',
    title: 'Per-Context Reverse Curricula for Sparse-Reward Reinforcement Learning',
    thumb: '/blog/assets/scout/assistance.svg',
    fullFigure: '/blog/assets/scout/assistance-method.svg',
    alt: 'Two tasks share a policy. In this example, the table goal starts at level 0 and the in-air goal at level 3. Each task’s success rate guides its assistance level.',
    paperUrl: 'https://arxiv.org/abs/2607.26417',
    authors: [{ name: 'Siddharth Aphale', me: true }, { name: 'Ayushman Singh' }],
    venue: 'Robot Learning',
    workshop: { conference: 'NeurIPS', acronym: 'WRL' },
    year: 2026,
    tags: ['rl-post-training', 'embodied-ai'],
    selected: 2,
    takeaway: 'A shared training schedule can leave harder robot tasks behind. We show when grouping by task works and when individual goals need their own schedules.',
    blurb:
      'A per-context reverse curriculum for sparse-reward embodied RL that withdraws assisted resets as each context improves, solving tasks uniform training never does.',
    links: [
      { label: 'code', href: 'https://github.com/siddharthaphale/pcrc' },
      { label: 'arXiv', href: 'https://arxiv.org/abs/2607.26417' },
      { label: 'poster', href: '/blog/assets/scout/poster-pcrc.pdf' },
      { label: 'blog', href: '/blog/2026/scout-per-context-scaffolds' },
    ],
  },
  {
    id: 'roborepair',
    title: 'Rethinking Self-Repair in Code-as-Policy Agents: What Drives Retry Success?',
    thumb: '/blog/assets/roborepair/retry-guidance.svg',
    alt: 'Across 252 initial failures on cube lifting and stacking, recovery within five retries was 68.3% with no feedback, 86.1% with a fixed task reminder and 85.3% with compiled feedback.',
    paperUrl: 'https://arxiv.org/abs/2611.06863',
    authors: [{ name: 'Siddharth Aphale', me: true }, { name: 'Ayushman Singh' }],
    venue: 'Robot Learning at Deployment',
    workshop: { conference: 'CoRL', acronym: 'Learn@Deploy' },
    year: 2026,
    tags: ['embodied-ai'],
    takeaway: 'Retry success alone leaves the role of failure-specific feedback unclear. In simulated robot manipulation, reusable task guidance improves recovery over resampling.',
    blurb:
      'Why do retries help robot code-writing agents? Not feedback about the failure: concise, task-compatible guidance explains the gain, even from the first attempt.',
    links: [
      { label: 'code', href: 'https://github.com/siddharthaphale/roborepair' },
      { label: 'arXiv', href: 'https://arxiv.org/abs/2611.06863' },
      { label: 'poster', href: '/blog/assets/roborepair/poster-roborepair.pdf' },
      { label: 'blog', href: '/blog/2026/compile-dont-reflect' },
    ],
  },
  {
    id: 'oblora',
    title: 'OBLoRA: Online Bayesian Low-Rank Adaptation for Large Language Models',
    authors: [{ name: 'Siddharth Aphale', me: true }, { name: 'Raghuram Shankar' }],
    venue: 'In preparation',
    year: 2026,
    tags: ['probabilistic-ml', 'rl-post-training'],
    blurb:
      'Adapts LLMs online in a single pass by Bayesian filtering over LoRA weights, with bounded memory and no replay.',
    // TODO: add paper/code links once the OBLoRA repo is public.
    links: [],
  },
  scgrtPaper,
  {
    id: 'passk-rl-readiness',
    title: 'SFT Overtraining Predicts Rank Inversion via Entropy Collapse Under RLVR',
    thumb: '/blog/assets/passk-rl-readiness/entropy-cycle.svg',
    alt: 'Low entropy may lead to repeated failures. When all attempts fail, reward variance and the group’s reward signal fall to zero.',
    paperUrl: 'https://arxiv.org/abs/2606.18487',
    authors: [{ name: 'Siddharth Aphale', me: true }, { name: 'Kelly Liu' }],
    venue: 'Deep Learning for Code',
    workshop: { conference: 'ICML', acronym: 'DL4C' },
    year: 2026,
    tags: ['rl-post-training'],
    selected: 1,
    takeaway: 'SFT overtraining can collapse output entropy and reverse checkpoint rankings during RL. We derive when GRPO loses its learning signal and propose a two-stage diagnostic.',
    blurb:
      'The best-scoring SFT checkpoint can be the worst start for RL: overtraining collapses entropy, and a cheap pre-RL check predicts it.',
    links: [
      { label: 'code', href: 'https://github.com/siddharthaphale/entropy-collapse-rlvr' },
      { label: 'arXiv', href: 'https://arxiv.org/abs/2606.18487' },
      { label: 'poster', href: '/projects/passk-rl-readiness/static/pdfs/poster-entropy-collapse-rlvr.pdf' },
      { label: 'blog', href: '/blog/2026/sft-checkpoint-rl-collapse' },
    ],
  },
]

// Published work, rendered as compact citation rows on /research (no thumb or
// blurb needed). Coauthors are kept in citation-style initials.
// TODO(sid): verify author order against the published versions. The thesis
// has no public page to link to yet.
export const publications = [
  {
    id: 'mtech-thesis',
    title: 'A Probabilistic Framework for Lithium-Ion Battery Health Prognostics',
    takeaway: 'How can we quantify uncertainty when predicting how a battery will age?',
    authors: [{ name: 'S. Aphale', me: true }],
    venue: 'M.Tech Thesis, BITS Pilani',
    thesis: true,
    year: 2023,
    tags: ['batteries', 'probabilistic-ml'],
  },
  {
    id: 'soc-available-power-sae',
    title:
      'A Model-Based Framework for Online State of Charge and Available Power Estimation in Li-ion Batteries',
    authors: [{ name: 'S. Aphale', me: true }],
    // Published as SAE Technical Paper 2023-01-0501.
    paperUrl:
      'https://saemobilus.sae.org/papers/a-model-based-framework-online-state-charge-available-power-estimation-li-ion-batteries-2023-01-0501',
    venue: 'SAE WCX World Congress Experience',
    year: 2023,
    links: [{ label: 'DOI', href: 'https://doi.org/10.4271/2023-01-0501' }],
    tags: ['batteries'],
  },
  {
    id: 'cell-failure-siat',
    title:
      'Failure of Li-Ion 18650 Cylindrical Cells Subjected to Mechanical Loading and Computational Model Development',
    authors: [
      { name: 'S. Aphale', me: true },
      { name: 'S. Dandge' },
      { name: 'R. Mahajan' },
      { name: 'V. Nandurdikar' },
      { name: 'M. Murugkar' },
    ],
    // Published as SAE Technical Paper 2021-26-0318.
    paperUrl:
      'https://saemobilus.sae.org/papers/failure-li-ion-18650-cylindrical-cells-subjected-mechanical-loading-computational-model-development-2021-26-0318',
    venue: 'SAE Symposium on International Automotive Technology (SIAT)',
    year: 2021,
    links: [{ label: 'DOI', href: 'https://doi.org/10.4271/2021-26-0318' }],
    tags: ['batteries'],
  },
  {
    id: 'liion-ev-review',
    title:
      'Li-ion Batteries for Electric Vehicles: Requirements, State of Art, Challenges and Future Perspectives',
    authors: [
      { name: 'S. Aphale', me: true },
      { name: 'A. Kelani' },
      { name: 'V. Nandurdikar' },
      { name: 'S. Lulla' },
      { name: 'S. Mutha' },
    ],
    paperUrl: 'https://ieeexplore.ieee.org/document/9314515',
    venue: 'IEEE International Conference on Power and Energy (PECon)',
    year: 2020,
    links: [{ label: 'DOI', href: 'https://doi.org/10.1109/PECon48942.2020.9314515' }],
    tags: ['batteries'],
  },
  {
    id: 'soc-mechanical-failure',
    title: 'Influence of State of Charge on Deformation Induced Mechanical Failure in Li-ion Cells',
    authors: [
      { name: 'S. Aphale', me: true },
      { name: 'S. Lulla' },
      { name: 'S. Marathe' },
    ],
    paperUrl: 'https://ieeexplore.ieee.org/document/9314514',
    venue: 'IEEE International Conference on Power and Energy (PECon)',
    year: 2020,
    links: [{ label: 'DOI', href: 'https://doi.org/10.1109/PECon48942.2020.9314514' }],
    tags: ['batteries'],
  },
  {
    id: 'cylindrical-deformation',
    title:
      'Deformation and Failure Behavior of Cylindrical Lithium-Ion Batteries Subjected to Mechanical Loading',
    authors: [
      { name: 'S. Aphale', me: true },
      { name: 'M. Murugkar' },
      { name: 'S. Lulla' },
      { name: 'P. Date' },
    ],
    paperUrl:
      'https://www.sae.org/papers/deformation-failure-behavior-cylindrical-lithium-ion-batteries-subjected-mechanical-loading-2020-28-0484/',
    venue: 'SAE Technical Paper 2020-28-0484',
    year: 2020,
    links: [{ label: 'DOI', href: 'https://doi.org/10.4271/2020-28-0484' }],
    tags: ['batteries'],
  },
  {
    id: 'nn-battery-performance',
    title:
      'A Neural Network Approach Towards Development of Computational Model for Performance Estimation of Commercial Lithium Ion Batteries',
    authors: [
      { name: 'S. Aphale', me: true },
      { name: 'J. Tope' },
      { name: 'N. Gharte' },
      { name: 'S. Lulla' },
      { name: 'A. Sahasrabuddhe' },
      { name: 'J. P. Shah' },
    ],
    // BICAME 2nd edition, Balikpapan, December 2018.
    paperUrl: 'https://ieeexplore.ieee.org/document/9084563',
    venue: 'IEEE Borneo International Conference on Applied Mathematics and Engineering (BICAME)',
    year: 2018,
    links: [{ label: 'DOI', href: 'https://doi.org/10.1109/BICAME45512.2018.1570491794' }],
    tags: ['batteries'],
  },
]

export function getResearchTopics() {
  const present = new Set([...papers, ...publications].flatMap((p) => p.tags || []))
  return [{ tag: 'all', label: 'All' }, ...TOPIC_ORDER.filter((t) => present.has(t.tag))]
}
