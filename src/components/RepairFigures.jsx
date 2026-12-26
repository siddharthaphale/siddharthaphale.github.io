import { counts, budgetCounts, earlierCounts, breadth, settings, staticStart } from '../data/repairFigures.json'
import { FigureLegend } from './paper/FigureLegend.jsx'
import './repair-figures.css'

// Source data in the RoboRepair paper repository:
// campaign5 (neutral prompt), campaign6 (initial & final success, cost),
// e01/e02 (earlierCounts), paper/results/{granularity,forest_breadth}.json.
// Counts follow N0–N4. Interval rows store label, estimate, lower, upper, n.

// The original campaign 5 analysis reports cumulative successes out of 252
// failures. Use the same counts for the headline and the two recovery curves.
const trials = 252
const strategies = [
  ['Resample', 'No advice', 'gray', '5 4'],
  ['Compiled', 'Advice for this error', 'blue'],
  ['Different-Label Feedback', 'Advice for another error', 'teal', '8 4'],
  ['Dev Top-1 Template', 'Fixed reminder per task', 'rust', '2 3'],
  ['Direct+Compiled', 'Edit the failed program', 'purple'],
]
const rate = n => n * 100 / trials
const pct = n => n.toFixed(1) + '%'
const signed = n => (n > 0 ? '+' : '') + n.toFixed(1).replace('-', '−')

function wilson(n) {
  const p = n / trials
  const z = 1.96
  const center = p + z ** 2 / (2 * trials)
  const radius = z * Math.sqrt((p * (1 - p) + z ** 2 / (4 * trials)) / trials)
  return [center - radius, center + radius].map(v => 100 * v / (1 + z ** 2 / trials))
}

function Chart({ title, note, children }) {
  return (
    <div className="repair-chart">
      <div className="repair-title">{title}</div>
      {note && <div className="repair-note">{note}</div>}
      {children}
    </div>
  )
}

function Bars({ rows, focus }) {
  return (
    <div className="repair-bars">
      {rows.map(([name, value], i) => (
        <div className="repair-bar" key={name} data-highlight={i === focus}>
          <span>{name}</span>
          <div className="repair-track" aria-hidden="true"><i style={{ width: value + '%' }} /></div>
          <b>{pct(value)}</b>
        </div>
      ))}
      <div className="repair-scale" aria-hidden="true">{[0, 25, 50, 75, 100].map(v => <span key={v}>{v}%</span>)}</div>
    </div>
  )
}

export function RecoveryBars() {
  const rows = strategies.map(([, name], i) => [name, rate(counts[i][4])])
  return (
    <Chart title="How often did the robot recover?" note="Share of 252 initial failures solved within five retries · Qwen2.5-Coder-7B">
      <Bars rows={rows} focus={1} />
    </Chart>
  )
}

// Original frames and first guided response for v3-M-cube_lift-sim185-g1
// (paper/figures/frames and e01_repair_baselines/full_seed0).
export function RepairFrames() {
  return (
    <div className="repair-chart">
      <div className="repair-frames">
        <div>
          <b>Initial attempt</b>
          <img src="/blog/assets/roborepair/initial-lift.png" width="295" height="460"
            alt="The empty gripper is above the red cube, which rests on the table." />
          <span>Cube left on the table</span>
        </div>
        <div>
          <b>Guided retry</b>
          <img src="/blog/assets/roborepair/guided-lift.png" width="295" height="460"
            alt="The gripper holds the red cube above the table." />
          <span>Cube lifted after reset</span>
        </div>
      </div>
    </div>
  )
}

export function RetryPrompt() {
  return (
    <section className="repair-prompt" aria-label="Example of a guided retry">
      <div className="repair-role"><b>User prompt</b> Guided retry · abridged</div>
      <dl>
        <div>
          <dt>Robot API</dt>
          <dd><code>get_object_pose, goto_pose, close_gripper, lift, …</code></dd>
        </div>
        <div>
          <dt>Task</dt>
          <dd>Lift the red cube off the table.</dd>
        </div>
        <div className="repair-feedback">
          <dt>Compiled feedback</dt>
          <dd>
            MUST: grasp the object before lifting/placing: goto_pose to the object's centre position, then close_gripper()<br />
            NEVER: lifting or placing before a successful grasp
          </dd>
        </div>
        <div>
          <dt>Instruction</dt>
          <dd>Write a fresh Python program using only the available API. Output only code.</dd>
        </div>
      </dl>
      <div className="repair-role"><b>Model response</b> Recorded Python code</div>
      <pre><code>{`goto_pose(get_object_pose("red_cube"))
close_gripper()
lift("red_cube")`}</code></pre>
    </section>
  )
}

export function RetryLoop() {
  return (
    <Chart title="What changes between retries?">
      <div className="retry-loop">
        <div><b>Identify the failure</b>The robot tried to lift the cube without a secure grasp.</div>
        <div><b>Select advice</b>Move to the cube’s centre before closing the gripper.</div>
        <div><b>Try a fresh program</b>Reset the scene and run the new code.</div>
      </div>
      <div className="retry-repeat">If the attempt fails, update the advice and repeat. Stop after five retries.</div>
    </Chart>
  )
}

// SVG draws just the data. The HTML labels keep their size as the plot resizes.
function Symbol({ index }) {
  return <i className={'repair-symbol shape-' + index} aria-hidden="true" />
}

export function RecoveryCurve({ budget = false }) {
  const ticks = budget ? [2000, 5000, 9500] : [1, 2, 3, 4, 5]
  const data = budget ? budgetCounts : counts
  const x = j => budget ? 100 * Math.log(ticks[j] / 2000) / Math.log(9500 / 2000) : 25 * j
  return (
    <Chart title={budget ? 'Recovery under a fixed token budget' : 'Recovery after each retry'}>
      <div className="repair-lines" role="img"
        aria-label={data.map((row, i) => strategies[i][0] + ' ' + row.map(n => pct(rate(n))).join(', ')).join('. ')}>
        {[0, 25, 50, 75, 100].map(v => (
          <div key={v} className="repair-grid" style={{ bottom: v + '%' }}><span>{v}%</span></div>
        ))}
        {ticks.map((tick, j) => (
          <div key={tick} className="repair-tick" style={{ left: x(j) + '%' }}>{tick.toLocaleString('en-US')}</div>
        ))}
        {data.map((row, i) => {
          const [name, , color, dash] = strategies[i]
          const pts = row.map((n, j) => [x(j), 100 - rate(n)])
          const limits = row.map(wilson)
          const edge = k => limits.map((bounds, j) => [x(j), 100 - bounds[k]])
          return (
            <div key={name} style={{ '--series': 'var(--chart-' + color + ')' }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {budget ? limits.map(([lo, hi], j) => (
                  <line key={j} x1={x(j)} y1={100 - hi} x2={x(j)} y2={100 - lo} stroke="var(--series)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                )) : <polygon points={edge(0).concat(edge(1).reverse()).join(' ')} fill="var(--series)" opacity=".12" />}
                <polyline points={pts.join(' ')} fill="none" stroke="var(--series)" strokeWidth="2" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
              </svg>
              {pts.map(([left, top], j) => (
                <span className="repair-point" key={j} style={{ top: top + '%', left: left + '%' }}><Symbol index={i} /></span>
              ))}
            </div>
          )
        })}
      </div>
      <div className="repair-x-label">{budget ? 'Model tokens per episode (log scale)' : 'Retry'}</div>
      <FigureLegend className="repair-key" note={budget
        ? 'Vertical lines show 95% Wilson intervals · 252 initial failures'
        : 'Shading shows 95% Wilson intervals · 252 initial failures'}>
        {strategies.map(([name, , color], i) => (
          <span key={name} style={{ '--series': 'var(--chart-' + color + ')' }}><Symbol index={i} />{name}</span>
        ))}
      </FigureLegend>
    </Chart>
  )
}

// Point and endpoints are in percentage points, except for the earlier
// conditions, which report recovery rates. Preserve the zero reference.
function IntervalPlot({ groups, ticks, reference = 0, rates = false, emphasis }) {
  const pos = v => (v - ticks[0]) / (ticks.at(-1) - ticks[0]) * 100 + '%'
  const label = v => rates ? pct(v) : signed(v)
  return (
    <div className="repair-intervals">
      {groups.map(({ title, rows }) => (
        <div key={title || 'main'}>
          {title && <div className="repair-group">{title}</div>}
          <div className="repair-interval-axis">
            {ticks.map(t => <span key={t} style={{ left: pos(t) }}>{t}{rates && '%'}</span>)}
          </div>
          {rows.map(([name, value, lo, hi, n]) => (
            <div className="repair-interval" key={name} data-highlight={name === emphasis}>
              <span>{name}{n && <small> · n = {n}</small>}</span>
              <div className="repair-rail" role="img" aria-label={`95% confidence interval from ${label(lo)} to ${label(hi)}`}>
                {ticks.map(t => <i key={t} style={{ left: pos(t) }} />)}
                <i className="repair-baseline" style={{ left: pos(reference) }} />
                <div style={{ left: pos(lo), right: 'calc(100% - ' + pos(hi) + ')' }} />
                <b style={{ left: pos(value) }} />
              </div>
              <b>{label(value)}</b>
            </div>
          ))}
        </div>
      ))}
      <FigureLegend>
        <span>
          <svg width="28" height="14" aria-hidden="true">
            <path d="M0 7H28" stroke="var(--chart-gray)" strokeWidth="2" />
            <circle cx="14" cy="7" r="4" fill="var(--chart-blue)" />
          </svg>
          {rates ? 'Recovery with 95% Wilson CI' : 'Difference with paired 95% CI'}
        </span>
        {emphasis && (
          <span>
            <svg width="14" height="14" aria-hidden="true">
              <path d="M7 1 13 7 7 13 1 7Z" fill="var(--chart-blue)" />
            </svg>
            {emphasis}
          </span>
        )}
        <span>
          <svg width="10" height="18" aria-hidden="true">
            <path d="M5 0V18" stroke="currentColor" strokeDasharray="4 3" />
          </svg>
          {rates ? 'No feedback' : 'No difference'}
        </span>
      </FigureLegend>
    </div>
  )
}

export function PairedContrasts() {
  const rows = [
    ['Resample', 17.1, 9.9, 24.2],
    ['Different-Label Feedback', -0.8, -6.3, 4.8],
    ['Dev Top-1 Template', -0.8, -6.7, 5.2],
  ]
  return (
    <Chart title="Does the advice need to match the error?" note="Compiled minus each alternative · Percentage points">
      <IntervalPlot groups={[{ rows }]} ticks={[-10, 0, 10, 20, 30]} />
    </Chart>
  )
}

export function EarlierRecovery() {
  const rows = earlierCounts.map(([name, count]) => [name, rate(count), ...wilson(count)])
  return (
    <Chart title="Recovery within five retries in the earlier experiment">
      <IntervalPlot groups={[{ rows }]} ticks={[0, 25, 50, 75, 100]} rates
        reference={rows.find(([name]) => name === 'Resample')[1]} emphasis="Compiled" />
    </Chart>
  )
}

export function RecoveryAcrossTasks() {
  return (
    <Chart title="How much did tailored advice change recovery?" note="Compiled minus Resample · Percentage points">
      <IntervalPlot groups={breadth} ticks={[-40, -20, 0, 20, 40, 60]} emphasis="Combined (7 settings)" />
    </Chart>
  )
}

export function ModelComparison() {
  const rows = [
    ['DeepSeek-6.7B', 9.2, -1.7, 20.0],
    ['Qwen-3B', 22.3, 12.5, 32.1],
    ['Qwen-7B', 17.1, 9.9, 24.2],
    ['Qwen-32B', 0, 0, 0],
  ]
  return (
    <Chart title="Recovery in separate model studies" note="Compiled minus Resample · Percentage points">
      <IntervalPlot groups={[{ rows }]} ticks={[-10, 0, 10, 20, 30, 40]} />
    </Chart>
  )
}

export function FixedPrompt() {
  return (
    <Chart title="Success across 700 scenes" note="Success rate from 0 to 100% · Model tokens per solved episode">
      <div className="repair-endpoints">
        {staticStart.map(([name, start, end, cost], i) => (
          <div key={name} className="repair-pair" data-highlight={i === 0}>
            <span>{name}</span>
            <div className="repair-pair-plot">
              <div style={{ left: start + '%', right: 100 - end + '%' }}>
                <span>{pct(start)}</span>
                <span>{pct(end)}</span>
              </div>
            </div>
            <span>{cost.toLocaleString('en-US')} tokens</span>
          </div>
        ))}
      </div>
      <FigureLegend>
        {['First attempt', 'Within six attempts'].map((label, i) => (
          <span key={label}>
            <svg width="14" height="14" aria-hidden="true">
              <circle cx="7" cy="7" r="5" fill={i ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
            </svg>
            {label}
          </span>
        ))}
      </FigureLegend>
    </Chart>
  )
}

export function FixedPrior() {
  const names = ['Resample', 'Compiled', 'Other-Episode Feedback', 'Cross-Task Feedback', 'Static Prior']
  return (
    <Chart title="How well did the same prompt transfer between tasks?" note="Recovery within five retries">
      <div className="repair-facets">
        {settings.map(([title, values]) => (
          <div key={title}>
            <div className="repair-group">{title}</div>
            <Bars rows={names.map((name, i) => [name, values[i]])} focus={4} />
          </div>
        ))}
      </div>
    </Chart>
  )
}
