import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import PaperRow from '../components/PaperRow.jsx'
import ResearchLandscape from '../components/ResearchLandscape.jsx'
import { CardLink } from '../components/PaperCard.jsx'
import { papers, publications, getResearchTopics } from '../data/papers.js'
import { service } from '../data/service.js'

const tagged = (paper, tag) => tag === 'all' || paper.tags?.includes(tag)
// Keep the editorial order within each year, with manuscripts in preparation first.
const inPrep = paper => paper.venue === 'In preparation'
const bibliography = [...papers, ...publications].sort((a, b) =>
  b.year - a.year || Number(inPrep(b)) - Number(inPrep(a))
)
const topics = getResearchTopics().map(({ tag, label }) => ({
  tag,
  label,
  menuLabel: tag === 'all' ? 'All topics' : label,
  count: bibliography.filter(p => tagged(p, tag)).length,
}))

function TopicFilter({ active, onChange }) {
  const container = useRef(null)
  const tabs = useRef(null)
  const restoreFocus = useRef(false)
  const [compact, setCompact] = useState(false)

  // Check both widths so a font change or a new topic can also switch layouts.
  useLayoutEffect(() => {
    const measure = () => {
      restoreFocus.current = container.current.contains(document.activeElement)
      setCompact(tabs.current.getBoundingClientRect().width > container.current.getBoundingClientRect().width)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container.current)
    observer.observe(tabs.current)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!restoreFocus.current) return
    const target = compact ? 'select' : '[aria-pressed="true"]'
    container.current.querySelector(target)?.focus({ preventScroll: true })
    restoreFocus.current = false
  }, [compact])

  return (
    <div ref={container} className="research-filter" data-compact={compact}>
      <div ref={tabs} className="research-tabs" role="group" aria-label="Filter by topic">
        {topics.map(({ tag, label, count }) => (
          <button
            key={tag}
            type="button"
            onClick={() => onChange(tag)}
            aria-pressed={active.tag === tag}
            className={`research-topic${active.tag === tag ? ' research-topic-active' : ''}`}
          >
            {label}
            <span className="research-topic-count">{count}</span>
          </button>
        ))}
      </div>
      {compact && (
        <label className="research-topic-picker">
          <span aria-hidden="true">{active.menuLabel}</span>
          <span aria-hidden="true" className="research-topic-count">({active.count})</span>
          <select aria-label="Filter publications by topic" value={active.tag} onChange={e => onChange(e.target.value)}>
            {topics.map(({ tag, menuLabel, count }) => (
              <option key={tag} value={tag}>{menuLabel} ({count})</option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}

function YearGroups({ items }) {
  const groups = new Map()
  for (const item of items) {
    if (!groups.has(item.year)) groups.set(item.year, [])
    groups.get(item.year).push(item)
  }
  return (
    <div className="section paper-years">
      {[...groups].map(([year, entries]) => (
        <section key={year} className="paper-year-group">
          <h3 className="paper-year">{year}</h3>
          <div className="paper-rows">
            {entries.map(paper => <PaperRow key={paper.id} paper={paper} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

export default function Research() {
  const { hash, key } = useLocation()
  useLayoutEffect(() => {
    if (hash !== '#papers' && hash !== '#thesis') return
    // Both the map height and the filter layout depend on post-mount measurements.
    // Wait for the reading font before aligning a shared link or a refresh.
    let cancelled = false
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready
      if (cancelled) return
      const target = document.getElementById(hash.slice(1)) ?? document.getElementById('papers')
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ behavior: 'instant' })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [hash, key])

  // Keep the active topic in the URL (?topic=batteries) so it is shareable
  // and survives refresh — same pattern as the blog's ?tag= filter.
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('topic')
  const activeTopic = topics.find(t => t.tag === requested) ?? topics[0]
  const topic = activeTopic.tag
  const setTopic = (t) => setSearchParams(t === 'all' ? {} : { topic: t }, { replace: true })

  const entries = bibliography.filter(paper => tagged(paper, topic))

  return (
    <div className="app-shell">
      <Header />

      <main className="research-page">
        <div className="research-heading">
          <h1 className="research-title">Research Landscape</h1>
          <a href="#papers">Browse publications ↓</a>
        </div>

        <p className="research-lede">
          Here’s what I’ve been working on lately.{' '}
          <span className="research-guide-hover">(Hover over a project to preview it, or click to read more.)</span>
          <span className="research-guide-click">(Click a solid label to explore a project.)</span>
          <span className="research-guide-tap">(Tap a solid label to explore a project.)</span>
          <a href="#papers">Browse publications ↓</a>
        </p>
        <ResearchLandscape />
        <div className="atlas-key">
          <span className="key-field">Research area</span>
          <span className="key-link">Work</span>
          <span className="key-progress">In progress</span>
        </div>
        <h2 className="papers-heading" id="papers" tabIndex={-1}>Publications</h2>
        <TopicFilter active={activeTopic} onChange={setTopic} />

        {entries.length ? (
          <YearGroups items={entries} />
        ) : (
          <p className="writing-empty">Nothing under this topic yet.</p>
        )}

        {/* Service sits outside the topic filter above: it is not tagged, so it
            stays put whatever topic is selected. */}
        {service.length > 0 && (
          <section className="section">
            <h2 className="section-heading">Service</h2>
            <div className="service-rows">
              {service.map((s) => (
                <p key={s.id} className="paper-cite">
                  {s.role},{' '}
                  <CardLink href={s.href} className="paper-cite-title">
                    {s.venue}
                  </CardLink>
                  , <em className="paper-cite-venue">{s.host}</em>.
                </p>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
