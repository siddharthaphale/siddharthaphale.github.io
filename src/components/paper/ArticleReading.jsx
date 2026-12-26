import { useLayoutEffect, useRef, useState } from 'react'
import FigureViewer from '../FigureViewer.jsx'

const sidebarQuery = '(min-width: 80em)'

export function ArticleContents({ children }) {
  const details = useRef(null)
  useLayoutEffect(() => {
    const panel = details.current
    const rail = window.matchMedia(sidebarQuery)
    const sync = () => { panel.open = rail.matches }
    function dismissOutside(event) {
      if (!rail.matches && panel.open && !panel.contains(event.target)) {
        panel.open = false
      }
    }
    function escape(event) {
      if (event.key !== 'Escape' || rail.matches || !panel.open) return
      panel.open = false
      panel.querySelector('summary').focus({ preventScroll: true })
    }
    sync()
    rail.addEventListener('change', sync)
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', escape)
    return () => {
      rail.removeEventListener('change', sync)
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  function navigate(event) {
    if (event.target.closest('a') && !window.matchMedia(sidebarQuery).matches) {
      details.current.open = false
    }
  }
  return (
    <nav className="toc" aria-label="Article contents" onClick={navigate}>
      <details ref={details}>
        <summary>Contents</summary>
        {children}
      </details>
    </nav>
  )
}

export function ArticleTable(props) {
  const region = useRef(null)
  const [wide, setWide] = useState(false)
  useLayoutEffect(() => {
    const box = region.current
    const observer = new ResizeObserver(() => setWide(box.scrollWidth > box.clientWidth + 1))
    observer.observe(box)
    observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="article-table">
      {wide && <span className="scroll-note">Scroll horizontally to see all columns ↔</span>}
      <div className="table-region" ref={region} tabIndex={wide ? 0 : undefined}
        role={wide ? 'region' : undefined} aria-label={wide ? 'Scrollable table' : undefined}>
        <table {...props} />
      </div>
    </div>
  )
}

export function ArticleImage({ src, alt, originalOnly = false, ...props }) {
  return (
    <FigureViewer src={src} alt={alt} className={originalOnly ? 'chart-source' : 'chart-open'}
      label={(originalOnly ? 'View original figure. ' : 'Enlarge figure. ') + alt}>
      {originalOnly ? 'Original' : <img className="paper-ink" src={src} alt={alt} {...props} />}
      <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" strokeWidth="1.75" fill="none" stroke="currentColor">
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6M10 6v8M6 10h8"/>
      </svg>
    </FigureViewer>
  )
}
