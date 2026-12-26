import { CardLink } from './PaperCard.jsx'
import CardTitle from './CardTitle.jsx'
import WorkshopVenue from './WorkshopVenue.jsx'

// Small arXiv mark from https://github.com/arXiv/arxiv-docs/blob/develop/source/assets/arxiv-logomark-small.svg
const resources = {
  arXiv: { icon: 'arxiv', action: 'Read on arXiv' },
  DOI: { icon: 'article', action: 'Open publication via DOI' },
  code: { icon: 'github-color', action: 'View code on GitHub' },
  blog: { icon: 'blog', action: 'Read blog post' },
}

function ResourceLink({ link, paperTitle }) {
  const { icon, action } = resources[link.label]
  return (
    <CardLink href={link.href} title={action} aria-label={`${action} — ${paperTitle}`}>
      <span className="paper-resource-icon" aria-hidden="true"
        style={{ '--icon': `url(/assets/images/icons/${icon}.svg)` }} />
    </CardLink>
  )
}

// Citation-style author display: "Siddharth Aphale" -> "S. Aphale". Tokens
// already written as initials ("J. P. Shah") pass through unchanged.
function abbreviate(name) {
  const parts = name.trim().split(/\s+/)
  if (parts.length < 2) return name
  const last = parts.pop()
  const initials = parts.map((w) => (w.endsWith('.') ? w : `${w[0]}.`)).join(' ')
  return `${initials} ${last}`
}

// "A, B, and C" over rendered nodes, so one name in the list can be bold.
function joinNodes(nodes) {
  return nodes.map((n, i) => (
    <span key={i}>
      {i > 0 && nodes.length > 2 ? ', ' : null}
      {i > 0 && i === nodes.length - 1 ? (nodes.length > 2 ? 'and ' : ' and ') : null}
      {n}
    </span>
  ))
}

export default function PaperRow({ paper }) {
  // Blog posts belong with the resource links. Reserve the title for the paper.
  const paperUrl = paper.paperUrl?.startsWith('/blog/') ? undefined : paper.paperUrl
  const title = <CardTitle>{paper.title}</CardTitle>
  const authors = paper.authors.map((a) =>
    a.me ? <strong className="paper-entry-me">{abbreviate(a.name)}</strong> : abbreviate(a.name),
  )
  // Show one paper link, then code and blog. Posters stay on the homepage and posts.
  const findLink = label => paper.links?.find(link => link.label === label)
  const links = [findLink('arXiv') ?? findLink('DOI'), findLink('code'), findLink('blog')].filter(Boolean)
  return (
    <div className="paper-entry" id={paper.thesis ? 'thesis' : undefined} tabIndex={paper.thesis ? -1 : undefined}>
      <p className="paper-entry-title">
        {paperUrl ? <CardLink href={paperUrl}>{title}</CardLink> : title}
      </p>
      <p className="paper-entry-authors">{joinNodes(authors)}</p>
      {paper.venue && (
        <p className="paper-entry-venue">
          {paper.workshop ? <WorkshopVenue paper={paper} expanded /> : <em>{paper.venue}</em>}
        </p>
      )}
      {links.length ? (
        <span className="paper-entry-links">
          {links.map(link => (
            <ResourceLink key={link.href} link={link} paperTitle={paper.title} />
          ))}
        </span>
      ) : null}
    </div>
  )
}
