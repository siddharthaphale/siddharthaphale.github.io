import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { clusters, edges, nodes } from '../data/landscape.js'
import { atlasLayout } from '../data/atlas.js'
import { projects } from '../data/projects.js'
import { papers, publications } from '../data/papers.js'
import CardTitle from './CardTitle.jsx'

const areas = Object.fromEntries(clusters.map(c => [c.id, c]))
const works = new Map([...papers, ...publications].map(work => [work.id, work]))
const projectById = new Map(projects.map(project => [project.id, project]))
const colors = c => c && { '--light': c.light, '--dark': c.dark }
function details(node) {
  if (node.status === 'upcoming') return { title: node.title, meta: 'In progress' }
  if (node.projectId) {
    const project = projectById.get(node.projectId)
    if (!project) return null
    return {
      title: project.articleTitle,
      label: project.title,
      meta: project.venue,
      note: project.note,
      takeaway: project.takeaway,
      link: project.paperUrl,
      external: true,
      action: 'Read on ' + project.source,
    }
  }
  const work = works.get(node.paperId)
  if (!work) return null
  return {
    title: work.title,
    meta: work.workshop
      ? `${work.workshop.conference} ${work.year} · ${work.workshop.acronym} Workshop`
      : [work.venue, work.year].filter(Boolean).join(' · '),
    takeaway: work.takeaway,
    link: work.thesis ? '/research#thesis' : work.links?.find(l => l.label === 'blog')?.href || work.paperUrl,
    action: work.thesis ? 'View thesis citation' : 'Read post',
  }
}
const neighbors = Object.fromEntries(nodes.map(n => [
  n.id, new Set(edges.filter(pair => pair.includes(n.id)).flat()),
]))

function WorkLink({ info, ...props }) {
  return info.external
    ? <a href={info.link} target="_blank" rel="noopener noreferrer" {...props} />
    : <Link to={info.link} {...props} />
}

// Place a preview against the label's visible edges, even after scrolling.
// Prefer a clear route to the other papers over empty space inside the map.
function positionPreview(preview) {
  const node = preview.parentElement
  const rect = node.getBoundingClientRect()
  const { width, height } = preview.getBoundingClientRect()
  const gap = 12
  // Keep the downward arc to Flow Matching visible while it's highlighted.
  const belowGap = node.dataset.node === 'n-fmlm' ? 36 : gap
  const maxX = document.documentElement.clientWidth - width - gap
  const maxY = document.documentElement.clientHeight - height - gap
  const labels = [...node.parentElement.querySelectorAll('.atlas-label')].map(label => ({
    rect: label.getBoundingClientRect(),
    link: label.matches('a'),
  }))

  let best
  function consider(side, x, y) {
    if (x < gap || x > maxX || y < gap || y > maxY) return
    let cost = 0
    for (const { rect, link } of labels) {
      const dx = Math.min(rect.right, x + width) - Math.max(rect.left, x)
      const dy = Math.min(rect.bottom, y + height) - Math.max(rect.top, y)
      if (dx > 0 && dy > 0) cost += dx * dy + (link ? width * height : 0)
    }
    if (!best || cost < best.cost) best = { x, y, side, cost }
  }
  // Allow a wider card to slide past a neighbouring project while keeping
  // the centre of the hovered label inside the card's horizontal span.
  const center = rect.left + rect.width / 2
  for (const start of [rect.left, rect.right - width, center - width / 2, center, center - width]) {
    const x = Math.max(gap, Math.min(start, maxX))
    consider('below', x, rect.bottom + belowGap)
    consider('above', x, rect.top - gap - height)
  }
  for (const start of [rect.top, rect.bottom - height]) {
    const y = Math.max(gap, Math.min(start, maxY))
    consider('right', rect.right + gap, y)
    consider('left', rect.left - gap - width, y)
  }
  if (!best || rect.bottom <= 0 || rect.top >= document.documentElement.clientHeight) {
    preview.style.visibility = 'hidden'
    return
  }
  preview.style.visibility = ''
  preview.dataset.side = best.side
  preview.style.left = best.x - rect.left + 'px'
  preview.style.top = best.y - rect.top + 'px'
  const vertical = best.side === 'above' || best.side === 'below'
  const anchor = vertical ? center - best.x : rect.top + rect.height / 2 - best.y
  const distance = best.side === 'below' ? belowGap : gap
  preview.style.setProperty('--anchor', anchor + 'px')
  preview.style.setProperty('--bridge', distance + (vertical ? rect.height : rect.width) + 'px')
}

function Preview({ info, onDismiss }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const reposition = () => positionPreview(el)
    const dismiss = event => {
      if (event.key === 'Escape') onDismiss(null)
    }
    reposition()
    const observer = new ResizeObserver(reposition)
    observer.observe(el)
    observer.observe(el.closest('.atlas'))
    window.addEventListener('scroll', reposition)
    window.addEventListener('resize', reposition)
    window.addEventListener('keydown', dismiss)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', reposition)
      window.removeEventListener('resize', reposition)
      window.removeEventListener('keydown', dismiss)
    }
  }, [onDismiss])

  return (
    <div ref={ref} className="atlas-preview">
      <div className="atlas-preview-meta">
        {info.meta}
        {info.note && <div>{info.note}</div>}
      </div>
      <strong><CardTitle>{info.title}</CardTitle></strong>
      {info.takeaway && <p>{info.takeaway}</p>}
      {info.link && <WorkLink info={info} tabIndex={-1}>{info.action}</WorkLink>}
    </div>
  )
}

export default function ResearchLandscape() {
  const container = useRef(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const map = container.current
    setWidth(map.getBoundingClientRect().width)
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setWidth(entry.contentRect.width)
    })
    observer.observe(map)
    return () => observer.disconnect()
  }, [])
  // A static page cannot know the viewport. Pick the nearer layout with CSS
  // until ResizeObserver provides the exact width for the interactive map.
  return (
    <div ref={container}>
      {width ? <Atlas width={width} /> : (
        <>
          <Atlas width={928} initial="wide" />
          <Atlas width={285} initial="narrow" />
        </>
      )}
    </div>
  )
}

function Atlas({ width, initial }) {
  const [active, setActive] = useState(null)
  const { height, points, regions, lines, style } = useMemo(() => atlasLayout(width), [width])

  return (
    <div className="atlas" data-initial={initial} role="group" aria-label="Research areas, projects and connections" style={style}>
      <svg viewBox={'0 0 ' + width + ' ' + height} preserveAspectRatio="none" aria-hidden="true" className="atlas-lines">
        {clusters.map(c => (
          <path key={c.id} className="atlas-region" d={regions[c.id]} style={colors(c)} />
        ))}
        {edges.map(([a, b], i) => (
          <path key={a + b} className="atlas-line"
            data-on={active && (active === a || active === b)}
            d={lines[i]} />
        ))}
      </svg>
      {nodes.map(node => {
        const info = details(node)
        const [x, y] = points[node.id]
        const show = active === node.id
        const kind = node.status || node.kind
        const name = node.label.map((line, i) => <span key={i}>{line}</span>)
        return (
          <div key={node.id} data-node={node.id} className={'atlas-node atlas-' + kind}
            data-faint={active && !neighbors[active].has(node.id)}
            data-current={show} data-anchor={node.anchor}
            style={{ ...colors(areas[node.in[0]]), left: x / width * 100 + '%', top: y / height * 100 + '%' }}
            onPointerEnter={e => e.pointerType === 'mouse' && setActive(node.id)}
            onPointerLeave={() => setActive(null)}
            onFocus={e => e.target.matches(':focus-visible') && setActive(node.id)}
            onBlur={e => {
              if (!e.currentTarget.contains(e.relatedTarget)) setActive(null)
            }}>
            {info?.link
              ? <WorkLink className="atlas-label" info={info} aria-label={info.action + ' — ' + (info.label || info.title)}>{name}</WorkLink>
              : <span className="atlas-label" aria-label={info && info.title + ', in progress'}>{name}</span>}
            {show && info && width >= 828 && <Preview info={info} onDismiss={setActive} />}
          </div>
        )
      })}
    </div>
  )
}
