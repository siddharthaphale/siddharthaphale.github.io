import { useSearchParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import PostCard from '../components/PostCard.jsx'
import { posts, externalPosts, getAllTags } from '../data/posts.js'

const tags = getAllTags()
const sorted = [...posts, ...externalPosts].sort((a, b) => b.date.localeCompare(a.date))

export default function Blog() {
  // Keep the active tab in the URL (?tag=research) so it is shareable and
  // survives navigating into a post and back.
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tag') || 'all'
  const filter = tags.includes(requested) ? requested : 'all'
  const setFilter = (t) => setSearchParams(t === 'all' ? {} : { tag: t }, { replace: true })

  const filtered = filter === 'all' ? sorted : sorted.filter((p) => p.tags.includes(filter))

  return (
    <div className="app-shell">
      <Header />

      <main className="writings-page">
        <div className="writings-header">
          <h1 className="page-title">Blog</h1>
          <p className="page-subtitle">Notes on research and my publications.</p>
        </div>

        <div className="writing-tags" role="group" aria-label="Filter posts by topic">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              aria-pressed={filter === t}
              className="writing-tag"
            >
              <span>{t}</span>
            </button>
          ))}
        </div>

        <div className="post-list">
          {filtered.length === 0 ? (
            <p className="writing-empty">
              {filter === 'all' ? 'No posts yet, check back soon.' : 'No posts under this tag yet.'}
            </p>
          ) : (
            filtered.map((p) => <PostCard key={p.slug} post={p} />)
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
