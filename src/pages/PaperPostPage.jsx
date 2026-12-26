import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { ArticleContents, ArticleImage, ArticleTable } from '../components/paper/ArticleReading.jsx'
import 'katex/dist/katex.min.css'
import '../styles/lilian-post.css'

const mdxComponents = {
  ArticleContents,
  ArticleImage,
  table: ArticleTable,
}

export default function PaperPostPage({ post, initialMdx }) {
  const location = useLocation()
  const [Mdx, setMdx] = useState(() => initialMdx)
  const [failed, setFailed] = useState(false)
  // Where "back to all posts" returns to — the filtered blog view we came from,
  // captured on mount so later in-page hash navigation can't clear it.
  const [backTo] = useState(location.state?.backTo || '/blog')

  // Direct visits hydrate with the same component used for static HTML.
  // Navigation within the site loads only the newly requested article.
  useEffect(() => {
    if (initialMdx) return
    let cancelled = false
    post.load()
      .then((mod) => {
        if (!cancelled) setMdx(() => mod.default)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [post, initialMdx])

  // On the initial render of a post, jump to the hash target if the page was
  // opened or refreshed directly on a section link (e.g. …#rank-inversion). The
  // browser's native jump fires before the async MDX mounts, so it misses. Keyed
  // on Mdx only (not the hash) so later in-page TOC clicks keep their smooth
  // CSS scroll instead of being overridden by this instant jump.
  useEffect(() => {
    if (!Mdx) return
    let id
    try {
      id = decodeURIComponent(window.location.hash.slice(1))
    } catch {
      // A malformed percent escape in a shared URL should only skip the jump.
      return
    }
    if (!id) return
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [Mdx])

  // Scroll-spy: highlight the section currently in view in the sidebar TOC.
  useEffect(() => {
    if (!Mdx) return
    const scope = document.querySelector('.lilian-post')
    if (!scope) return
    const links = Array.from(scope.querySelectorAll('.toc a'))
    const linkByHash = new Map(links.map((a) => [a.getAttribute('href'), a]))
    const headings = Array.from(scope.querySelectorAll('.post-content h2[id]'))
      .filter((heading) => linkByHash.has('#' + heading.id))
    if (!headings.length) return

    let activeId = null
    const update = () => {
      const line = window.innerHeight * 0.2
      let current = headings[0]
      for (const h of headings) {
        if (h.getBoundingClientRect().top - line <= 1) current = h
        else break
      }
      if (current.id === activeId) return
      activeId = current.id
      links.forEach((a) => a.removeAttribute('aria-current'))
      const active = linkByHash.get('#' + current.id)
      active.setAttribute('aria-current', 'location')

      // Only scroll the contents list. A page jump would interrupt reading.
      const list = active.closest('.inner')
      if (list && list.scrollHeight > list.clientHeight) {
        const bounds = list.getBoundingClientRect()
        const item = active.getBoundingClientRect()
        if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
        if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
      }
    }

    let frame
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [Mdx])

  return (
    <div className="app-shell">
      <Header />

      <main className="paper-page">
        <p className="paper-back">
          <Link to={backTo}>← All posts</Link>
        </p>

        {failed ? (
          <p role="alert">
            This article could not be loaded. <a href={location.pathname}>Reload the page</a>
          </p>
        ) : Mdx ? (
          <Mdx components={mdxComponents} title={post.title} />
        ) : (
          <p role="status">Loading article…</p>
        )}
      </main>
    </div>
  )
}
