export function FigureLegend({ children, note, className = '' }) {
  return (
    <div className={`figure-legend ${className}`.trim()} role="group" aria-label="Figure legend">
      <div className="figure-legend-items">{children}</div>
      {note && <div className="figure-legend-note">{note}</div>}
    </div>
  )
}
