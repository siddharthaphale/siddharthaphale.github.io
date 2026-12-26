import { papers } from './papers.js'
import { projects } from './projects.js'

// Keep article titles and diagram previews in sync with the paper cards.
function paperPost(id) {
  const { title, thumb, alt, fullFigure } = papers.find((paper) => paper.id === id)
  return { title, cover: thumb, coverAlt: alt, fullFigure }
}

// Blog posts. Add an entry here and a matching MDX file under src/posts/.
//
// {
//   slug: 'my-post',
//   title: 'My Post',
//   date: '2026-06-16',
//   tags: ['research', 'my publications'],
//   excerpt: 'One-line summary.',
//   cover: '/blog/assets/<slug>/cover.png',   // optional
//   coverAlt: 'A description of the cover diagram.',
//   fullFigure: '/blog/assets/<slug>/method.svg',   // optional detailed view
//   load: () => import('../posts/<slug>.mdx'),
// }
//
// To keep a post unpublished, put its entry in the DRAFTS array below instead
// of here: drafts are visible in `npm run dev` but never built into the live
// site. Move it up here when it's ready to release.
const ALL_POSTS = [
  {
    slug: 'goal-retrieval-vs-action-ordering',
    ...paperPost('contrastive-critic-limits'),
    date: '2026-10-05',
    tags: ['my publications'],
    excerpt:
      'Goal retrieval tests how well a critic ranks goals for a given action. Best-of-K selection requires ranking actions by expected return for a fixed goal.',
    load: () => import('../posts/goal-retrieval-vs-action-ordering.mdx'),
  },
  {
    slug: 'compile-dont-reflect',
    ...paperPost('roborepair'),
    date: '2026-07-12',
    tags: ['my publications'],
    excerpt:
      'Stochastic code generation can itself enable recovery from execution failures, making it difficult to isolate the contribution of diagnostic feedback.',
    load: () => import('../posts/compile-dont-reflect.mdx'),
  },
  {
    slug: 'scout-per-context-scaffolds',
    ...paperPost('scout'),
    date: '2026-07-01',
    tags: ['my publications'],
    excerpt:
      'In sparse-reward reinforcement learning, aggregate success can conceal differences in learning progress. We investigate when a shared curriculum is sufficient and when individual tasks or contexts require separate schedules.',
    load: () => import('../posts/scout-per-context-scaffolds.mdx'),
  },
  {
    slug: 'sft-checkpoint-rl-collapse',
    ...paperPost('passk-rl-readiness'),
    date: '2026-06-16',
    tags: ['my publications'],
    excerpt:
      'Supervised fine-tuning can improve pass@1 while reducing policy entropy, potentially limiting exploration during reinforcement learning.',
    load: () => import('../posts/sft-checkpoint-rl-collapse.mdx'),
  },
]

// Drafts. Only bundled during local dev (`npm run dev`), where they show up in
// the list and are reachable by URL so you can keep editing. The whole array is
// dead-code-eliminated from the production build, so neither the metadata nor
// the post's content chunk is ever shipped or reachable on the live site.
// Add an unreleased post's entry here (with its MDX under src/posts/) to keep it
// off the live site until it's ready to move up into ALL_POSTS.
const DRAFTS = import.meta.env?.DEV
  ? [
    ]
  : []

export const posts = [...ALL_POSTS, ...DRAFTS]

// External articles use the write-up's publication date, independent of the manuscript.
export const externalPosts = projects.filter(project => project.articleTitle).map(project => ({
  slug: project.id,
  title: project.articleTitle,
  cover: project.thumb,
  coverAlt: project.alt,
  fullFigure: project.fullFigure,
  date: project.articleDate,
  href: project.paperUrl,
  source: project.source,
  excerpt: project.articleExcerpt ?? project.blurb,
  tags: ['research'],
}))

// Canonical filter tabs, always shown, even before any posts exist. Other tags
// (such as 'research') appear only while some post carries them, so no tab
// ever opens onto an empty list.
const CANONICAL_TAGS = ['my publications']

export function postUrl(post) {
  return `/blog/${post.date.slice(0, 4)}/${post.slug}`
}

export function getAllTags() {
  const set = new Set(CANONICAL_TAGS)
  for (const p of [...posts, ...externalPosts]) for (const t of p.tags) set.add(t)
  return ['all', ...Array.from(set)]
}
