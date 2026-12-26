export const clusters = [
  { id: 'rl', label: 'Reinforcement Learning', light: '#467C58', dark: '#89bc99' },
  { id: 'embodied', label: 'Embodied AI', light: '#a45268', dark: '#db99ab' },
  { id: 'probml', label: 'Probabilistic ML', light: '#4b6ea2', dark: '#99b8e0' },
  { id: 'graphml', label: 'Graph ML', light: '#775f9f', dark: '#bfabd9' },
  { id: 'generative', label: 'Generative Models', light: '#a66b12', dark: '#e5b866' },
]

export const nodes = [
  { id: 'rl-core', label: ['Reinforcement Learning'], kind: 'concept', anchor: true, in: ['rl'] },
  { id: 'n-entropy', label: ['Entropy Collapse'], kind: 'work', paperId: 'passk-rl-readiness', in: ['rl'] },
  { id: 'n-scout', label: ['Reverse Curricula'], kind: 'work', paperId: 'scout', in: ['rl'] },
  { id: 'n-critic', label: ['Contrastive Critics'], kind: 'work', paperId: 'contrastive-critic-limits', in: ['rl'] },

  { id: 'n-compile', label: ['Self-Repair'], kind: 'work', paperId: 'roborepair', in: ['embodied'] },
  { id: 'embodied-core', label: ['Embodied AI'], kind: 'concept', anchor: true, in: ['embodied'] },

  { id: 'fm', label: ['Foundation Models'], kind: 'hub', in: [] },

  { id: 'graph-ml', label: ['Graph ML'], kind: 'concept', anchor: true, in: ['graphml'] },
  { id: 'n-scgrt', label: ['scGRT'], kind: 'work', projectId: 'scgrt', in: ['graphml'] },

  { id: 'uq', label: ['Probabilistic ML'], kind: 'concept', anchor: true, in: ['probml'] },
  {
    id: 'n-oblora', label: ['Online Bayesian', 'LoRA'], kind: 'work', status: 'upcoming', in: ['probml'],
    title: 'Online Bayesian low-rank adaptation',
  },
  { id: 'n-thesis', label: ['Battery Prognostics', 'Master’s Thesis'], kind: 'work', paperId: 'mtech-thesis', in: ['probml'] },
  { id: 'normalizing-flows', label: ['Normalizing Flows'], kind: 'concept', in: ['probml'] },

  { id: 'vi', label: ['Variational Inference'], kind: 'concept', in: ['generative'] },
  { id: 'flow-matching', label: ['Flow Matching'], kind: 'concept', in: ['generative'] },
  {
    id: 'n-fmlm', label: ['Flow-Based', 'Language Models'], kind: 'work', status: 'upcoming', in: ['generative'],
    title: 'Flow-Based Language Models',
  },
  { id: 'genmod', label: ['Generative Models'], kind: 'concept', anchor: true, in: ['generative'] },
]

export const edges = [
  ['n-entropy', 'rl-core'],
  ['n-scout', 'rl-core'],
  ['n-critic', 'rl-core'],
  ['n-critic', 'n-scout'],
  ['n-scout', 'embodied-core'],
  ['n-critic', 'embodied-core'],
  ['n-compile', 'embodied-core'],
  ['fm', 'n-entropy'],
  ['fm', 'n-compile'],
  ['fm', 'n-oblora'],
  ['graph-ml', 'n-scgrt'],
  ['n-oblora', 'uq'],
  ['uq', 'n-thesis'],
  ['n-thesis', 'normalizing-flows'],
  ['n-thesis', 'vi'],
  ['normalizing-flows', 'flow-matching'],
  ['flow-matching', 'genmod'],
  ['genmod', 'vi'],
  ['vi', 'normalizing-flows'],
  ['fm', 'n-fmlm'],
  ['n-fmlm', 'flow-matching'],
]
