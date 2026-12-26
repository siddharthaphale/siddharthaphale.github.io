import { ScoutCurve, ScoutLegend, SeedLegend, SeedStrip } from './ScoutFigures.jsx'
import { doorKey, granularity, selfConflict } from '../data/scoutDetails.json'
import './scout-details.css'

export function ScoutMethod() {
  return (
    <div className="scout-details">
      <div className="scout-method">
        <div>
          <div className="scout-detail-title">Active starting level by context</div>
          <div className="scout-levels">
            {[2, 0, 3].map((active, row) => (
              <div className="scout-level-row" key={row} role="img"
                aria-label={`Context ${row + 1} is at level ${active}`}>
                <span>Context {row + 1}</span>
                {[0, 1, 2, 3, 4].map(level => (
                  <span key={level} className={level === active ? 'is-active' : ''}>{level}</span>
                ))}
              </div>
            ))}
            <div className="scout-level-scale"><span>Unassisted</span><span>Most help</span></div>
          </div>
        </div>
        <div>
          <div className="scout-detail-title">How SCOUT updates one row</div>
          <ol>
            <li>Start the agent at the highlighted level.</li>
            <li>Record whether the attempt succeeded.</li>
            <li>Use that context’s history to reduce help, restore it or hold the level steady.</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

// The three comparisons are the six-run results from c5_p0_results and
// c5_withingroup_6seed. The appendix scores use the original SVG dot positions.
const methods = ['SCOUT', 'Group frontier', 'RFCL advance', 'ACED-style', 'PLR cells', 'ALP cells']
const starts = ['Automatic SCOUT', 'Automatic global', 'Automatic fixed', 'Automatic mixture', 'Manual SCOUT', 'Target start']

function SeedPlot({ title, metric, labels, values, max, percent = false }) {
  const show = x => percent ? Math.round(x * 100) + '%' : String(x)
  return (
    <div className="seed-plot">
      <div className="scout-detail-title">{title}</div>
      <div className="seed-metric">{metric}</div>
      {values.map((row, i) => {
        const sorted = [...row].sort((a, b) => a - b)
        const median = (sorted[2] + sorted[3]) / 2
        const tick = percent ? show(median) : median.toFixed(3)
        return (
          <div className="seed-row" data-scout={i === 0} key={labels[i]}>
            <span className="seed-label">{labels[i]}</span>
            <SeedStrip scores={row} median={median} max={max}
              label={`${labels[i]}, median ${tick} across six runs`} />
          </div>
        )
      })}
      <div className="seed-axis">{[0, max / 2, max].map(v => <span key={v}>{show(v)}</span>)}</div>
    </div>
  )
}

export function ScoutGranularity() {
  return (
    <div className="scout-details">
      <div className="seed-comparisons">
        <SeedPlot title="Table and in-air" metric="Worst-group AUC" labels={methods} values={granularity[0]} max={0.6} />
        <SeedPlot title="Meta-World" metric="Worst final success" labels={methods} values={granularity[1]} max={1} percent />
        <SeedPlot title="Two heights" metric="Worst-band AUC" labels={methods} values={granularity[2]} max={0.8} />
      </div>
      <SeedLegend />
    </div>
  )
}

export function ScoutSelfConflict() {
  return (
    <div className="scout-details">
      <SeedPlot title="Which starting points helped the weaker group?"
        metric="Held-out AUC" labels={starts} values={selfConflict} max={0.8} />
      <SeedLegend />
    </div>
  )
}

// Preserve the polylines and clipped standard deviation bands of fig_dk16_access.svg,
// normalized to the plot area. The unassisted series ends before iteration 3,000.
const doorKeyLines = [
  { label: 'Target start', color: 'gray', dash: '2 4', ...doorKey[0] },
  { label: 'Global annealing', color: 'rust', dash: '6 4', ...doorKey[1] },
  { label: 'Automatic SCOUT', color: 'blue', ...doorKey[2] },
]

export function ScoutDoorKey() {
  return (
    <div className="scout-chart">
      <ScoutCurve title="DoorKey 16 × 16" label="Held-out success with automatic SCOUT rises to about 80%, well above global annealing and target-start training."
        lines={doorKeyLines} ticks={['0', '1,000', '2,000', '3,000']} options={{ axis: 'Training iteration', large: true }} />
      <ScoutLegend lines={doorKeyLines} runs="three" />
    </div>
  )
}
