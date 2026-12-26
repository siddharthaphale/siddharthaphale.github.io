import { Link } from 'react-router-dom'
import FigureViewer, { FigureThumbnail } from './FigureViewer.jsx'
import CardTitle from './CardTitle.jsx'
import WorkshopVenue from './WorkshopVenue.jsx'

// Internal blog routes navigate in the same tab via React Router (no reload).
// External links and PDFs open in a new tab; other internal static pages
// (e.g. /projects/*, which are not SPA routes) use a normal same-tab anchor.
export function CardLink({ href, ...props }) {
  const newTab = /^https?:\/\//.test(href) || href.endsWith('.pdf')
  if (newTab) {
    return <a href={href} target="_blank" rel="noreferrer" {...props} />
  }
  if (href.startsWith('/blog/')) return <Link to={href} {...props} />
  return <a href={href} {...props} />
}

function PaperThumbnail({ paper, title }) {
  if (!paper.thumb) return null
  const className = `paper-thumb-wrap${paper.wide ? ' is-wide' : ''}`
  if (paper.selected) {
    return <FigureThumbnail src={paper.thumb} fullSrc={paper.fullFigure} alt={paper.alt} className={className} />
  }

  const image = <img className="paper-thumb" src={paper.thumb} alt={paper.alt} loading="lazy" />
  return (
    <div className={className}>
      {paper.enlargeThumb ? (
        <a className="paper-thumb-link" href={paper.fullFigure || paper.thumb} target="_blank" rel="noreferrer"
          aria-label={`Open full-size diagram for ${title} in a new tab`}>
          {image}
        </a>
      ) : image}
    </div>
  )
}

export default function PaperCard({ paper }) {
  const title = paper.articleTitle ?? paper.title
  const links = paper.articleTitle
    ? [{ label: 'blog', href: paper.paperUrl }, ...(paper.links ?? [])]
    : paper.links
  return (
    <article className={`paper-card${paper.wide ? ' paper-card-wide' : ''}`}>
      <PaperThumbnail paper={paper} title={title} />

      <div className="paper-body">
        <p className="paper-venue-top">
          {paper.workshop ? (
            <WorkshopVenue paper={paper} />
          ) : (
            <>{paper.venue}{paper.year && ', ' + paper.year}</>
          )}
          {paper.note ? <> &middot; {paper.note}</> : null}
          {paper.award ? <span className="paper-award"> &middot; {paper.award}</span> : null}
        </p>

        {/* No paperUrl (e.g. nothing public to link to yet) renders a plain,
            unclickable title instead of a dead link. */}
        {paper.paperUrl ? (
          <CardLink href={paper.paperUrl} className="paper-title">
            <CardTitle>{title}</CardTitle>
          </CardLink>
        ) : (
          <span className="paper-title">{title}</span>
        )}

        <p className="paper-authors">
          {paper.authors.map((a, i) => (
            <span key={`${a.name}-${i}`}>
              {a.me ? <strong>{a.name}</strong> : a.name}
              {a.equal ? '*' : ''}
              {i < paper.authors.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>

        {paper.blurb ? <p className="paper-blurb">{paper.blurb}</p> : null}

        {links?.length || paper.thumb ? (
          <div className="paper-links">
            {links?.map((l, i) => (
              <span key={l.href + i}>
                <CardLink href={l.href}>{l.label}</CardLink>
              </span>
            ))}
            {paper.thumb && (
              <FigureViewer src={paper.fullFigure || paper.thumb} alt={paper.alt}
                className="paper-figure-link" label={`View figure for ${title}`}>
                figure
              </FigureViewer>
            )}
          </div>
        ) : null}
      </div>
    </article>
  )
}
