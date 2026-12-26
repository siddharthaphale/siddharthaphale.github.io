import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import App, { loadArticle } from '../src/App.jsx'
import { pages, metadata } from '../src/site.js'

function Head({ page }) {
  const { title, canonical, tags } = metadata(page)
  return (
    <>
      <title>{title}</title>
      <link rel="canonical" href={canonical || undefined} />
      {Object.entries(tags).map(([key, content]) => key.startsWith('og:')
        ? <meta key={key} property={key} content={content} />
        : <meta key={key} name={key} content={content} />)}
    </>
  )
}

// Include each article's own styles before first paint, including styles
// shared by multiple figure components. Vite already linked the main bundle.
function articleAssets(post, manifest) {
  if (!post) return ''
  const seen = new Set(['index.html'])
  const links = new Set()
  function visit(id) {
    if (seen.has(id)) return
    seen.add(id)
    const chunk = manifest[id]
    if (!chunk) throw new Error(`No client bundle for ${id}`)
    for (const dependency of chunk.imports || []) visit(dependency)
    for (const css of chunk.css || []) links.add(`<link rel="stylesheet" crossorigin href="/${css}">`)
    links.add(`<link rel="modulepreload" crossorigin href="/${chunk.file}">`)
  }
  visit('src/pages/PaperPostPage.jsx')
  visit(`src/posts/${post.slug}.mdx`)
  return [...links].join('\n')
}

export async function prerender() {
  const template = await readFile('dist/index.html', 'utf8')
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
  for (const page of [...pages, null]) {
    const initialArticle = await loadArticle(page?.post)
    const body = renderToString(
      <StaticRouter location={page?.path || '/404.html'}>
        <App initialArticle={initialArticle} />
      </StaticRouter>
    )
    const html = template
      .replace('<!--route-meta-->', () => renderToStaticMarkup(<Head page={page} />))
      .replace('</head>', () => articleAssets(page?.post, manifest) + '</head>')
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    const directory = join('dist', page?.path || '')
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, page ? 'index.html' : '404.html'), html)
  }
  console.log(`Generated ${pages.length} pages and a separate 404 page.`)
}
