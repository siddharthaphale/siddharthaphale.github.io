import { Link, useLocation } from 'react-router-dom'
import { postUrl } from '../data/posts.js'
import { FigureThumbnail } from './FigureViewer.jsx'
import CardTitle from './CardTitle.jsx'

const blogDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

export default function PostCard({ post }) {
  const href = post.href || postUrl(post)
  const title = <CardTitle>{post.title}</CardTitle>
  // Remember which filtered blog view this card was opened from, so the post's
  // "back to all posts" link can return to it (with the tab still selected).
  const { pathname, search } = useLocation()
  const backState = { backTo: `${pathname}${search}` }
  return (
    <article className="post-card">
      <h2 className="post-title">
        {post.href ? (
          <a href={href} target="_blank" rel="noopener noreferrer">{title}&nbsp;↗</a>
        ) : (
          <Link to={href} state={backState}>{title}</Link>
        )}
      </h2>
      <div className="post-card-meta">
        {(post.date || post.source) && (
          <p className="post-date">
            {post.date && <time dateTime={post.date}>{blogDate.format(new Date(post.date))}</time>}
            {post.date && post.source && ' · '}
            {post.source}
          </p>
        )}
        {post.cover && (
          <FigureThumbnail src={post.cover} fullSrc={post.fullFigure}
            alt={post.coverAlt || post.title} className="post-cover" label={`View figure for ${post.title}`}>
            <span>figure</span>
          </FigureThumbnail>
        )}
      </div>
      {post.excerpt && <p className="post-excerpt">{post.excerpt}</p>}
    </article>
  )
}
