import { tasks, fetch as fetchResults, shelf, meta } from '../data/scoutFigures.json'
import { FigureLegend } from './paper/FigureLegend.jsx'
import './scout-figures.css'

// Data from the SCOUT paper's cached runs and mw_conflict_*.csv. Each trace
// stores [mean, population SD] at equally spaced steps in the evaluation window.
// The six settings use the paper's 200-point interpolation grid. The shelf
// comparison keeps every evaluation, including the peak at iteration 1,650.
const target = { label: 'Target start', color: 'gray', dash: '2 4' }
const shared = { label: 'Global annealing', color: 'rust', dash: '6 4' }
const scout = { label: 'SCOUT', color: 'blue' }
const lineColor = ({ color }) => `var(--chart-${color})`

export function ScoutLegend({ lines, runs }) {
  return (
    <FigureLegend note={`Shading shows ±1 SD across ${runs} runs.`}>
      {lines.map(line => (
        <span key={line.label}>
          <svg width="24" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="100%" y2="5" stroke={lineColor(line)}
              strokeWidth="2.5" strokeDasharray={line.dash} />
          </svg>
          {line.label}
        </span>
      ))}
    </FigureLegend>
  )
}

export function SeedLegend({ className }) {
  return (
    <FigureLegend className={className}>
      <span>
        <svg width="10" height="14" aria-hidden="true">
          <circle cx="5" cy="7" r="3" fill="var(--chart-gray)" />
        </svg>
        One run
      </span>
      <span>
        <svg width="10" height="14" aria-hidden="true">
          <path d="M5 0 V14" stroke="var(--ink)" strokeWidth="2" />
        </svg>
        Median of six runs
      </span>
    </FigureLegend>
  )
}

// Labels use normal HTML so narrowing the plot never scales down the text.
function trace({ values, from = 0, to = 1, linePath, bandPath }, max) {
  if (linePath) return { line: linePath, band: bandPath }
  function points(k) {
    return values.map(([mean, sd], i) => {
      const x = from + (to - from) * i / (values.length - 1)
      const y = Math.min(1, Math.max(0, (mean + k * sd) / max))
      return `${(x * 100).toFixed(2)},${((1 - y) * 100).toFixed(2)}`
    })
  }
  return { line: 'M' + points(0).join(' '), band: 'M' + points(1).concat(points(-1).reverse()).join(' ') + 'Z' }
}

export function ScoutCurve({ title, label, lines, ticks, options = {} }) {
  const { assistance, axis, large } = options
  const levels = assistance ? ['4', '3', '2', '1', '0'] : ['100%', '50%', '0%']
  const paths = lines.map(line => trace(line, assistance ? 4 : 1))
  return (
    <div role="img" aria-label={label} className={large ? 'scout-plot scout-plot-large' : 'scout-plot'}>
      {title && <div className="scout-plot-title">{title}</div>}
      <div className="scout-drawing">
        {levels.map((level, i) => (
          <span key={level} className="scout-level" style={{ top: `${100 * i / (levels.length - 1)}%` }}>
            <span>{level}</span>
          </span>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines.map((line, i) => (
            <path key={line.label} d={paths[i].band} fill={lineColor(line)} fillOpacity=".14" />
          ))}
          {lines.map((line, i) => (
            <path key={line.label} d={paths[i].line} fill="none" stroke={lineColor(line)}
              vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeDasharray={line.dash}
              strokeWidth={line.dash ? 1.9 : 2.25} />
          ))}
        </svg>
        {ticks.map((tick, i) => (
          <span key={tick} className="scout-tick" style={{ left: `${100 * i / (ticks.length - 1)}%` }}>
            {tick}
          </span>
        ))}
      </div>
      {axis && <div className="scout-axis">{axis}</div>}
    </div>
  )
}

function steps(n) {
  return n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : `${+(n / 1000).toFixed(1)}k`
}

export function ScoutTasks() {
  return (
    <div className="scout-chart">
      <div className="scout-title">Held-out success over training</div>
      <div className="scout-panels">
        {tasks.map(task => {
          const lines = [
            { ...target, values: task.target },
            { ...shared, values: task.shared },
            { ...scout, values: task.scout },
          ]
          const rates = lines.map(({ label, values }) => `${label} ${Math.round(values.at(-1)[0] * 100)}%`)
          return <ScoutCurve key={task.title} title={task.title} lines={lines}
            label={`${task.title}. Mean held-out success at the end of the measurement window, after ${task.to.toLocaleString('en-US')} steps. ${rates.join(', ')}.`}
            ticks={[task.from, (task.from + task.to) / 2, task.to].map(steps)} />
        })}
      </div>
      <div className="scout-axis">Environment steps</div>
      <ScoutLegend lines={[target, shared, scout]} runs="five or six" />
    </div>
  )
}

const methods = {
  per_context_success: 'SCOUT',
  fixed2: 'Fixed middle',
  random_scaffold: 'Random scaffold',
  global_anneal: 'Global annealing',
  global_linear_continuous: 'Continuous schedule',
  rfcl_style: 'RFCL style',
  global_mixture: 'Shared mixture',
  uniform: 'Target start',
}

export function SeedStrip({ scores, median, max, label }) {
  const x = score => `${3 + 94 * score / max}%`
  return (
    <svg width="100%" height="32" role="img"
      aria-label={label || `AUC across six runs, ${scores.map(v => v.toFixed(3)).join(', ')}.`}>
      <line x1="3%" x2="97%" y1="16" y2="16" stroke="var(--chart-grid)" />
      {scores.map((value, i) => (
        <circle key={i} cx={x(value)} cy={[5, 23, 14, 27, 10, 18][i]} r="3" fill="currentColor" />
      ))}
      <line x1={x(median)} x2={x(median)} y1="2" y2="30" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  )
}

function Results({ rows, max, groups }) {
  return (
    <>
      <div className="scout-note">Medians across six runs. AUC measures progress for the weaker group. The last two columns show final success rates.</div>
      <table className="scout-results" aria-label={`Worst-group AUC and final success for ${groups.join(' and ')}`}>
        <thead>
          <tr>
            <th scope="col">Method</th>
            <th scope="col" className="scout-seeds">
              <span className="scout-range"><span>0</span>AUC by run<span>{max}</span></span>
            </th>
            <th scope="col">AUC</th>
            {groups.map(group => <th key={group} scope="col">{group}</th>)}
          </tr>
        </thead>
        <tbody>
          {Object.entries(rows).filter(([, row]) => row.scores).map(([code, row]) => (
            <tr key={code}>
              <th scope="row">{methods[code]}</th>
              <td className="scout-seeds"><SeedStrip {...row} max={max} /></td>
              <td>{row.median.toFixed(3)}</td>
              {row.final.map((rate, i) => (
                <td key={groups[i]}>
                  <span className="scout-rate">
                    <span aria-hidden="true"><span style={{ width: rate + '%' }} /></span>
                    {rate}%
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <SeedLegend className="scout-seeds" />
    </>
  )
}

const fetchLines = [
  { label: 'Table', color: 'blue', dash: '6 4', values: fetchResults.table },
  { label: 'In air', color: 'teal', values: fetchResults.air },
]
const shelfLines = [
  { ...shared, values: shelf.shared },
  { label: 'Shared mixture', color: 'gray', dash: '2 4', values: shelf.mixture },
  { ...scout, values: shelf.scout },
]

export function ScoutFetch() {
  return (
    <div className="scout-chart">
      <div className="scout-title">Table and in-air goals on FetchPickAndPlace</div>
      <Results rows={fetchResults} max={0.5} groups={['Table', 'In air']} />
      <div className="scout-pair">
        <div>
          <div className="scout-plot-title">Fetch · SCOUT assistance level</div>
          <ScoutCurve label="SCOUT phased out help for table goals by around one million environment steps. The in-air goals still received help at the end of training."
            ticks={['0', '960k', '1.92M']} lines={fetchLines.map(line => ({ ...line, from: 800 / 1920000 }))}
            options={{ assistance: true, axis: 'Environment steps' }} />
          <ScoutLegend lines={fetchLines} runs="six" />
        </div>
        <div>
          <div className="scout-plot-title">Meta-World · Shelf success</div>
          <ScoutCurve label="At 6,000 iterations, mean shelf success was 62% with SCOUT, 38% with the shared mixture and zero with global annealing."
            ticks={['0', '2,000', '4,000', '6,000']} lines={shelfLines.map(line => ({ ...line, from: 150 / 6000 }))}
            options={{ axis: 'Training iteration' }} />
          <ScoutLegend lines={shelfLines} runs="six" />
        </div>
      </div>
    </div>
  )
}

export function ScoutComparison() {
  return (
    <div className="scout-chart">
      <div className="scout-title">How did each method perform on the two tasks?</div>
      <Results rows={meta} max={0.25} groups={['Push', 'Shelf']} />
    </div>
  )
}

const assistanceLines = [
  { label: 'Pushing', color: 'blue', dash: '6 4', values: meta.push },
  { label: 'Shelf placement', color: 'teal', values: meta.shelf },
]

export function ScoutAssistance() {
  return (
    <div className="scout-chart">
      <div className="scout-title">How SCOUT phased out help</div>
      <div className="scout-note">Higher levels give the robot more help. At level zero, it starts each attempt on its own.</div>
      <ScoutCurve lines={assistanceLines.map(line => ({ ...line, to: 5975 / 6000 }))}
        label="Assistance levels for both tasks start at four. At iteration 5,000, the mean level is 0.05 for pushing and 0.91 for shelf placement."
        ticks={['0', '2,000', '4,000', '6,000']}
        options={{ large: true, assistance: true, axis: 'Training iteration' }} />
      <ScoutLegend lines={assistanceLines} runs="six" />
    </div>
  )
}
