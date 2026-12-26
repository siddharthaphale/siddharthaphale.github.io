import { defineConfig } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { visit } from 'unist-util-visit'

// Give every heading an `id` slug (like rehype-slug, but dependency-free) so the
// in-post Table of Contents anchor links resolve and scroll to their section.
function rehypeSlugHeadings() {
  const slugify = (s) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
  const getText = (node) =>
    node.type === 'text' ? node.value : (node.children || []).map(getText).join('')
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (/^h[1-6]$/.test(node.tagName)) {
        node.properties = node.properties || {}
        if (!node.properties.id) node.properties.id = slugify(getText(node))
      }
    })
  }
}

// remark-math creates `math` (block) and `inlineMath` MDAST nodes but doesn't
// set the hast data that remark-rehype needs to produce the class names
// rehype-katex v7 looks for (`math-display` / `math-inline`). Without these,
// rehype-katex renders everything in inline mode — no katex-display wrapper.
function remarkMathHast() {
  return (tree) => {
    visit(tree, 'math', (node) => {
      node.data = node.data || {}
      node.data.hName = 'div'
      node.data.hProperties = { className: ['math', 'math-display'] }
      node.data.hChildren = [{ type: 'text', value: node.value }]
    })
    visit(tree, 'inlineMath', (node) => {
      node.data = node.data || {}
      node.data.hName = 'span'
      node.data.hProperties = { className: ['math', 'math-inline'] }
      node.data.hChildren = [{ type: 'text', value: node.value }]
    })
  }
}

// Match GitHub Pages' directory indexes locally, including extensionless
// links in the existing bibliography. Unknown paths must keep their 404.
function previewPages(server) {
  const dist = join(server.config.root, server.config.build.outDir)
  server.middlewares.use((req, res, next) => {
    const path = req.url.split('?')[0]
    if (!/^\/[\w/-]*$/.test(path)) return next()
    if (existsSync(join(dist, path, 'index.html'))) {
      if (!path.endsWith('/')) req.url = req.url.replace(path, path + '/')
      return next()
    }
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync(join(dist, '404.html')))
  })
}

export default defineConfig(({ isPreview }) => ({
  base: '/',
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [
    { name: 'preview-pages', configurePreviewServer: previewPages },
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkGfm, remarkMath, remarkMathHast],
        rehypePlugins: [rehypeSlugHeadings, rehypeKatex],
      }),
    },
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
  ],
}))
