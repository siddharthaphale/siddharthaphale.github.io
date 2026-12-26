import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Research from './pages/Research.jsx'
import Blog from './pages/Blog.jsx'
import NotFound from './pages/NotFound.jsx'
import { findPage, syncMetadata } from './site.js'
import './App.css'

const loadReader = () => import('./pages/PaperPostPage.jsx')
const LazyReader = lazy(loadReader)

// Direct article visits hydrate the complete HTML. The other routes can skip
// downloading the article component, math styles and MDX until they are needed.
export async function loadArticle(post) {
  if (!post) return null
  const [reader, content] = await Promise.all([loadReader(), post.load()])
  return { post, Reader: reader.default, Mdx: content.default }
}

export default function App({ initialArticle }) {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const page = findPage(pathname)
  const article = page?.post === initialArticle?.post ? initialArticle : null
  const Reader = article?.Reader || LazyReader

  useLayoutEffect(() => syncMetadata(page), [page])
  // Keep the browser's initial fragment jump instant while fonts and the
  // map settle. Smooth scrolling is for subsequent in-page navigation.
  useEffect(() => {
    const ready = () => { document.documentElement.dataset.ready = '' }
    if (document.readyState === 'complete') ready()
    else window.addEventListener('load', ready, { once: true })
    return () => window.removeEventListener('load', ready)
  }, [])
  useLayoutEffect(() => {
    if (type === 'PUSH' && !window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, type])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/research" element={<Research />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:year/:slug" element={page?.post ? (
        <Suspense fallback={<p role="status">Loading article…</p>}>
          <Reader key={page.path} post={page.post} initialMdx={article?.Mdx} />
        </Suspense>
      ) : <NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
