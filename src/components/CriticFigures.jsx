import { useId } from 'react'
import { actionsByRank, densityContours, rankDistributions } from '../data/pointMazeRanks.js'
import { calibration, controlled, distance, retrieval } from '../data/criticFigures.js'
import { FigureLegend } from './paper/FigureLegend.jsx'
import './critic-figures.css'

export function MazeExample() {
  return (
    <div className="critic-example">
      <div className="critic-junction">
        <svg viewBox="0 0 300 160" role="img" aria-label="From one junction, the direct route and a longer detour both lead to the east exit.">
          <path d="M 62 76 V 20 H 46" stroke="var(--chart-gray)" strokeDasharray="4 4" fill="none" />
          <circle cx="46" cy="20" r="3.5" fill="var(--chart-gray)" />
          <text x="35" y="25" textAnchor="end">West</text>
          <path d="M 62 76 H 245" stroke="var(--chart-blue)" strokeWidth="3" />
          <path d="M 62 76 V 141 H 245 V 76" stroke="var(--chart-rust)" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" fill="none" />
          <circle cx="62" cy="76" r="5.5" fill="var(--ink)" />
          <circle cx="245" cy="76" r="5.5" fill="var(--chart-teal)" />
          <g fontWeight="600">
            <text x="49" y="81" fill="var(--ink)" textAnchor="end">Start</text>
            <text x="257" y="81" fill="var(--chart-teal)">East</text>
            <text x="154" y="64" fill="var(--chart-blue)" textAnchor="middle">Direct · 7</text>
            <text x="154" y="130" fill="var(--chart-rust)" textAnchor="middle">Detour · 8</text>
          </g>
        </svg>
        <table className="critic-scores">
          <caption>Illustrative critic scores</caption>
          <thead>
            <tr><th scope="col">Route</th><th scope="col">West</th><th scope="col">East</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Direct</th><td>1</td><td>7</td></tr>
            <tr><th scope="row">Detour</th><td>2</td><td>8</td></tr>
          </tbody>
        </table>
      </div>
      <div className="critic-questions">
        <p><strong>Which exit does each route reach?</strong>Read across each row. East scores higher for both routes.</p>
        <p><strong>Which route does the critic choose?</strong>Read down the East column. The detour wins, 8 to 7.</p>
      </div>
    </div>
  )
}

const models = [
  { key: 'td_q', label: 'TD-Q', color: 'var(--chart-teal)' },
  { key: 'raw_bilinear', label: 'Raw bilinear', color: 'var(--chart-blue)' },
  { key: 'cosine', label: 'Cosine', color: 'var(--chart-rust)' },
  { key: 'hybrid', label: 'Hybrid', color: 'var(--chart-purple)' },
]
const tasks = Object.keys(calibration)
const symbols = [
  'M -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0',
  'M -3 -3 h 6 v 6 h -6 Z',
  'M 0 -4 L 3.6 2.6 H -3.6 Z',
  'M 0 -4 L 4 0 L 0 4 L -4 0 Z',
]

function Key({ byTask = false, colorsOnly = false }) {
  const entries = byTask ? tasks.map(label => ({ label, color: 'var(--text-secondary)' })) : models
  return (
    <div className="figure-legend-items critic-key" role="group" aria-label={byTask ? 'Scatterplot tasks' : 'Critics'}>
      {entries.map(({ label, color }, i) => (
        <span key={label}>
          <svg width={byTask ? 14 : 24} height="14" aria-hidden="true">
            {!byTask && <path d="M 0 7 H 24" stroke={color} strokeWidth={colorsOnly ? 3 : 2} />}
            {!colorsOnly && <path d={symbols[i]} transform={byTask ? 'translate(7 7) scale(1.5)' : 'translate(12 7) scale(1.35)'} fill={color} />}
          </svg>
          {label}
        </span>
      ))}
    </div>
  )
}

// Map the data into a 300-unit panel. Axis values retain their native scale.
const scale = ([lo, hi], start, end) => value => start + (end - start) * (value - lo) / (hi - lo)
const tick = value => String(value).replace('-', '−')

function Plot({ title, description, xLabel, xDomain, xTicks, xTick = tick, yDomain, yTicks, series, xs, scatter = false }) {
  const x = scale(xDomain, 35, 284)
  const y = scale(yDomain, 160, 10)
  const lines = scatter ? [] : models.map(({ key, color }) => {
    const { mean, sd } = series[key]
    const coords = (i, offset) => [x(xs[i]), y(mean[i] + offset)]
    const band = sd && [...sd.map((d, i) => coords(i, d)), ...sd.map((d, i) => coords(i, -d)).reverse()]
    return { key, color, points: mean.map((_, i) => coords(i, 0)), band }
  })

  return (
    <div className="critic-panel">
      <div className="critic-panel-title">{title}</div>
      <svg viewBox="0 0 300 190" role="img" aria-label={description}>
        {yTicks.map(value => (
          <g key={value}>
            <path d={`M 35 ${y(value)} H 284`} stroke="var(--chart-grid)" />
            <text x="28" y={y(value) + 4} textAnchor="end">{tick(value)}</text>
          </g>
        ))}
        {xTicks.map(value => (
          <text key={value} x={x(value)} y="181" textAnchor="middle">{xTick(value)}</text>
        ))}
        {lines.map(({ key, band, color }) => band && (
          <polygon key={key} points={band.join(' ')} fill={color} opacity=".2" />
        ))}
        {lines.map(({ key, color, points }, i) => (
          <g key={key} fill={color}>
            <polyline points={points.join(' ')} stroke={color} strokeWidth="2" strokeLinejoin="round" fill="none" />
            {points.map(([cx, cy], j) => (
              <path key={j} transform={`translate(${cx} ${cy})`} d={symbols[i]} />
            ))}
          </g>
        ))}
        {scatter && (
          <>
            <path d={`M ${x(0)} 10 V 160`} stroke="var(--chart-gray)" strokeDasharray="3 4" />
            {models.map(({ key, color }) => (
              <g key={key} fill={color}>
                {retrieval[key].map(([tau, auc, sx, sy], i) => (
                  <g key={tasks[i]}>
                    <path stroke={color} strokeWidth="1.5" d={`M ${x(tau - sx)} ${y(auc)} H ${x(tau + sx)} M ${x(tau)} ${y(auc - sy)} V ${y(auc + sy)}`} />
                    <path transform={`translate(${x(tau)} ${y(auc)}) scale(1.2)`} d={symbols[i]} />
                  </g>
                ))}
              </g>
            ))}
          </>
        )}
      </svg>
      <div>{xLabel}</div>
    </div>
  )
}

const choices = [1, 2, 4, 8, 16, 32, 64, 128, 256]

export function BestOfK() {
  const metrics = ['score', 'value'].map(metric => Object.fromEntries(models.map(({ key }) => {
    const values = controlled[metric][key]
    return [key, { mean: metric === 'score' ? values.map(v => v - values[0]) : values }]
  })))
  const axis = { xDomain: [0, 8], xTicks: [0, 2, 4, 6, 8], xs: choices.map(Math.log2), xTick: i => choices[i], xLabel: 'Number of candidates (K)' }
  return (
    <div className="critic-plots">
      <div className="critic-grid">
        <Plot {...axis} title="Score gain over a single candidate" series={metrics[0]}
          description="From 1 to 256 candidates, the selected score increases for all four critics, each on its own scale."
          yDomain={[0, 1.4]} yTicks={[0, 0.4, 0.8, 1.2]} />
        <Plot {...axis} title="True value of the chosen move" series={metrics[1]}
          description="From 1 to 256 candidates, TD-Q improves from −0.66 to −0.06. All three contrastive critics finish below −0.9."
          yDomain={[-1.2, 0]} yTicks={[-1.2, -0.9, -0.6, -0.3, 0]} />
      </div>
      <FigureLegend note="Each critic measures score gains on its own scale.">
        <Key />
      </FigureLegend>
    </div>
  )
}

export function RetrievalPlots() {
  return (
    <div className="critic-plots">
      <div className="critic-grid">
        <Plot scatter title="Retrieval AUC" xLabel={<>Progress ordering (Kendall’s τ<sub>b</sub>)</>}
          description="Each symbol represents one task. The raw and cosine critics score 0.96–1.00 on retrieval, yet neither ranks progress as well as TD-Q."
          xDomain={[-0.16, 0.9]} xTicks={[-0.1, 0, 0.2, 0.4, 0.6, 0.8]}
          yDomain={[0.78, 1.015]} yTicks={[0.8, 0.85, 0.9, 0.95, 1]} />
        <Plot title="Mean score for a future goal" xLabel="Steps to goal" series={distance}
          description="Once scores are scaled to 1 for the nearest goals, TD-Q falls to 0.51 at the farthest goals. The other critics stay above 0.8."
          xs={Array.from({ length: 10 }, (_, i) => 1 + (i + 0.5) * 5.9)}
          xDomain={[0, 60]} xTicks={[0, 15, 30, 45, 60]} yDomain={[0, 1.1]} yTicks={[0, 0.25, 0.5, 0.75, 1]} />
      </div>
      <FigureLegend note="Shapes identify tasks in the scatterplot. Error bars and bands show ±1 SD across three seeds.">
        <Key colorsOnly />
        <Key byTask />
      </FigureLegend>
    </div>
  )
}

export function ProgressPlots() {
  return (
    <div className="critic-plots">
      <div className="critic-panel-title">Mean progress by critic score</div>
      <div className="critic-grid">
        {tasks.map(task => (
          <Plot key={task} title={task} xLabel="Critic score percentile" series={calibration[task]}
            description={`${task}. TD-Q has the highest mean progress in the top score decile. The other curves are flatter or fall near the top.`}
            xs={[5, 15, 25, 35, 45, 55, 65, 75, 85, 95]} xDomain={[0, 100]} xTicks={[0, 25, 50, 75, 100]}
            yDomain={[0.55, 1]} yTicks={[0.6, 0.7, 0.8, 0.9, 1]} />
        ))}
      </div>
      <FigureLegend note="Shading shows ±1 SD across three seeds.">
        <Key />
      </FigureLegend>
    </div>
  )
}

const actionTicks = [-1, -0.5, 0, 0.5, 1]
const axisPosition = scale([-1.1, 1.1], 0, 188)
const poolPosition = scale([0, 100], 0, 188)
const percentile = rank => 100 * rank / actionsByRank.length

function ActionPool() {
  const gradient = useId()
  return (
    <svg viewBox="0 0 300 224" role="img" aria-label="The 64 actions are shaded by reference percentile. TD-Q chose the highest-ranked action, marked with a star. The other critics chose different actions.">
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="1" y2="0">
          <stop stopColor="var(--rank-low)" />
          <stop offset="1" stopColor="var(--rank-high)" />
        </linearGradient>
      </defs>
      <g transform="translate(43 7)">
        {actionTicks.map(n => (
          <g key={n}>
            <path d={`M0 ${axisPosition(-n)}h188 M${axisPosition(n)} 0v188`} stroke="var(--chart-grid)" strokeWidth=".75" />
            <text x="-7" y={axisPosition(-n) + 4} textAnchor="end">{tick(n)}</text>
            <text x={axisPosition(n)} y="208" textAnchor="middle">{tick(n)}</text>
          </g>
        ))}
        <g transform="scale(1.88)" fill="var(--chart-gray)" fillOpacity=".08" stroke="var(--chart-gray)" strokeOpacity=".32" strokeWidth=".4">
          {densityContours.map((points, i) => <polygon key={i} points={points} />)}
        </g>
        {actionsByRank.map(([x, y], i) => (
          <circle key={i} cx={poolPosition(x)} cy={poolPosition(y)} r="3.35"
            fill={`color-mix(in srgb, var(--rank-high) ${percentile(i + 1)}%, var(--rank-low))`}
            stroke="var(--page-reading)" strokeWidth=".5" />
        ))}
        {models.map(({ key, color }, i) => {
          const { selectedRank } = rankDistributions[key]
          const [x, y] = actionsByRank[selectedRank - 1]
          const best = selectedRank === actionsByRank.length
          return (
            <g key={key} transform={`translate(${poolPosition(x)} ${poolPosition(y)})`}>
              <path transform={best ? 'scale(2.8)' : 'scale(2)'} d={symbols[i]} fill={color}
                stroke="var(--page-reading)" strokeWidth=".75" strokeLinejoin="round" />
              {best && <path d="M0 -5.8 1.5 -1.9 5.6 -1.8 2.4 .8 3.5 4.8 0 2.5 -3.5 4.8 -2.4 .8 -5.6 -1.8 -1.5 -1.9Z" fill="var(--page-reading)" />}
            </g>
          )
        })}
        <rect x="200" width="9" height="188" rx="2" fill={`url(#${gradient})`} />
        {[0, 50, 100].map(n => (
          <text key={n} x="215" y={192 - poolPosition(n)}>{n}</text>
        ))}
      </g>
    </svg>
  )
}

function RankViolins() {
  const x = scale([0, 100], 68, 268)
  return (
    <svg viewBox="0 0 300 224" role="img" aria-label="Median reference percentiles were 100 for TD-Q, 62 for raw bilinear, 41 for cosine and 61 for hybrid. Horizontal lines show the middle half of each distribution.">
      {[0, 25, 50, 75, 100].map(n => (
        <g key={n}>
          <path d={`M${x(n)} 7v188`} stroke={n === 50 ? 'var(--chart-gray)' : 'var(--chart-grid)'}
            strokeDasharray={n === 50 ? '3 4' : undefined} />
          <text x={x(n)} y="215" textAnchor="middle">{n}</text>
        </g>
      ))}
      {models.map(({ key, label, color }, i) => {
        const { quartiles, medianLabel, violin } = rankDistributions[key]
        const [lo, median, hi] = quartiles.map(rank => x(percentile(rank)))
        return (
          <g key={key} transform={`translate(0 ${32 + 46 * i})`}>
            <text x="57" textAnchor="end" y="4">{label === 'Raw bilinear' ? 'Raw' : label}</text>
            <polygon points={violin} transform="translate(68 0) scale(2 16.56)" fill={color} fillOpacity=".2"
              stroke={color} strokeWidth="1.3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={`M${lo} 0H${hi}`} stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
            <path transform={`translate(${median} 0) scale(1.45)`} d={symbols[i]} fill={color}
              stroke="var(--page-reading)" strokeWidth=".8" strokeLinejoin="round" />
            <text x="299" y="4" textAnchor="end">{medianLabel}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function CandidateRanks() {
  return (
    <div className="critic-plots">
      <div className="critic-grid critic-ranks">
        <div className="critic-panel">
          <div className="critic-panel-title">One set of 64 actions</div>
          <ActionPool />
          <div>Action coordinates (a₁, a₂)</div>
        </div>
        <div className="critic-panel">
          <div className="critic-panel-title">Choices across 688 queries</div>
          <RankViolins />
          <div>Reference percentile of selected action</div>
        </div>
      </div>
      <FigureLegend className="critic-choice-key" note="Dot colour shows reference percentile. The star marks the best action. Horizontal lines span the middle 50%.">
        {models.map(({ label, color }, i) => (
          <span key={label}>
            <svg width="16" height="16" aria-hidden="true">
              <path transform="translate(8 8) scale(1.6)" d={symbols[i]} fill={color} />
            </svg>
            {label}
          </span>
        ))}
      </FigureLegend>
    </div>
  )
}
