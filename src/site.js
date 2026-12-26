import { posts, postUrl } from './data/posts.js'

const origin = 'https://siddharthaphale.github.io'
const author = 'Siddharth Aphale'

// The build and client-side navigation share one list of public routes.
// Query parameters and section links always share their parent page's metadata.
export const pages = [
  {
    path: '/',
    title: author,
    description: 'Senior Data Scientist at Elysia. Research on reinforcement learning, test-time reasoning for language models and embodied agents, and battery prognostics.',
  },
  {
    path: '/research',
    title: 'Research',
    description: 'Explore my research landscape, workshop papers, thesis and publications on reinforcement learning, probabilistic machine learning and battery health.',
  },
  {
    path: '/blog',
    title: 'Blog',
    description: 'Notes on machine learning research, with illustrated explanations of my work on robotics, language models and single-cell perturbation prediction.',
  },
  ...posts.map(post => ({ path: postUrl(post), title: post.title, description: post.excerpt, post })),
]

export function findPage(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return pages.find(page => page.path === path)
}

export function metadata(page) {
  const title = page?.title || 'Page not found'
  const description = page?.description || 'This page could not be found.'
  const canonical = page ? new URL(page.path === '/' ? '/' : page.path + '/', origin).href : ''
  const card = page?.post?.slug || page?.path.slice(1) || 'og-card'
  const image = new URL(`/assets/images/${card}.png`, origin).href
  return {
    title: title === author ? title : title + ' — ' + author,
    canonical,
    tags: {
      robots: page ? 'index, follow' : 'noindex',
      description,
      'og:type': page?.post ? 'article' : 'website',
      'og:url': canonical,
      'og:title': title,
      'og:description': description,
      'og:image': image,
      'og:image:alt': title,
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
    },
  }
}

export function syncMetadata(page) {
  const { title, canonical, tags } = metadata(page)
  document.title = title
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.append(link)
  }
  if (canonical) link.href = canonical
  else link.removeAttribute('href')
  for (const [key, content] of Object.entries(tags)) {
    const attribute = key.startsWith('og:') ? 'property' : 'name'
    let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute(attribute, key)
      document.head.append(tag)
    }
    tag.content = content
  }
}
