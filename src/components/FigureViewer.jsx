import { useEffect, useRef, useState } from 'react'
import '../styles/figure-viewer.css'

export function FigureThumbnail({ src, fullSrc, alt, className, label, children }) {
  return (
    <FigureViewer src={fullSrc || src} alt={alt} className={`figure-thumbnail ${className}`}
      label={label || `Enlarge diagram. ${alt}`}>
      <img src={src} alt={alt} loading="lazy" />
      {children}
    </FigureViewer>
  )
}

export default function FigureViewer({ src, alt, className, label, children }) {
  const dialog = useRef(null)
  const [zoom, setZoom] = useState(false)
  const [open, setOpen] = useState(false)

  // Mount just the requested diagram, even when a page offers many previews.
  useEffect(() => {
    if (open) dialog.current.showModal()
  }, [open])

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <dialog ref={dialog} className="chart-view" aria-label={alt}
          onClose={() => { setOpen(false); setZoom(false) }}
          onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
          <div className="chart-tools">
            <a href={src} download>Download</a>
            <button type="button" onClick={() => setZoom(!zoom)}>{zoom ? 'Fit to screen' : 'Zoom in'}</button>
            <button type="button" onClick={() => dialog.current.close()}>Close ✕</button>
          </div>
          <div className="chart-scroll" tabIndex={0} data-zoom={zoom}>
            <img src={src} alt={alt} onClick={() => setZoom(!zoom)} />
          </div>
        </dialog>
      )}
    </>
  )
}
