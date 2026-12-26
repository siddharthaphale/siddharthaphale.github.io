import { useId, useLayoutEffect, useRef, useState } from 'react'
import { beforeRL, deepSeekScores, duringRL, interventions, passChange, qwenScores } from '../data/sftCurves'
import { FigureLegend } from './paper/FigureLegend.jsx'
import './sft-figures.css'

const series = {
  '1.0': { color: 'var(--chart-blue)', mark: 'circle' },
  '1.9': { color: 'var(--chart-teal)', mark: 'square' },
  '2.9': { color: 'var(--chart-gold)', mark: 'up' },
  '3.8': { color: 'var(--chart-purple)', mark: 'down' },
  '5.8': { color: 'var(--chart-rust)', mark: 'diamond' },
  qwen: { color: 'var(--chart-blue)', mark: 'circle', name: 'Qwen' },
  deepSeek: { color: 'var(--chart-gray)', mark: 'square', name: 'DeepSeek' },
}
const epochs = Object.keys(qwenScores).map(Number)
const steps = Array.from({ length: 8 }, (_, i) => (i + 1) * 50)
const entropySteps = Array.from({ length: 40 }, (_, i) => (i + 1) * 10)
const percent = v => Math.round(v * 100) + '%'

function Mark({ item, x, y, size = 3.5 }) {
  const { mark, color } = item
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
      {mark === 'circle' && <circle r="1" />}
      {mark === 'square' && <rect x="-1" y="-1" width="2" height="2" />}
      {mark === 'diamond' && <path d="M0 -1.3 1.3 0 0 1.3 -1.3 0Z" />}
      {mark === 'up' && <path d="M0 -1.35 1.2 1 -1.2 1Z" />}
      {mark === 'down' && <path d="M0 1.35 1.2 -1 -1.2 -1Z" />}
    </g>
  )
}

function Legend({ data, label, note, children }) {
  return (
    <FigureLegend className="sft-legend" note={note}>
      {label && <span className="sft-legend-label">{label}</span>}
      {Object.keys(data).map(key => (
        <span key={key}>
          <svg width="12" height="12" aria-hidden="true">
            <Mark item={series[key]} x={6} y={6} size={4} />
          </svg>
          {series[key].name || key}
        </span>
      ))}
      {children && <div className="figure-legend-items">{children}</div>}
    </FigureLegend>
  )
}

function LineKey({ dash, children }) {
  return (
    <span>
      <svg width="24" height="12" aria-hidden="true">
        <path d="M0 6H24" stroke="currentColor" strokeWidth="2" strokeDasharray={dash} />
      </svg>
      {children}
    </span>
  )
}

const scale = ([lo, hi], start, end, log) => value => {
  const ratio = log ? Math.log(value / lo) / Math.log(hi / lo) : (value - lo) / (hi - lo)
  return start + (end - start) * ratio
}

// Lay out the axes at the panel's actual width to keep labels the same size on phones.
function Plot({
  description, children, xTitle = 'GRPO training step', xRange = [0, 400],
  xTicks = [0, 100, 200, 300, 400], yRange = [0, 0.9], yTicks = [0, .2, .4, .6, .8],
  xFormat = String, yFormat = percent, xLog, yLog, top = 13, left = 40,
}) {
  const svg = useRef(null)
  const [width, setWidth] = useState(340)
  useLayoutEffect(() => {
    const el = svg.current
    const measure = () => setWidth(el.clientWidth)
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    return () => resize.disconnect()
  }, [])
  const right = width - 20
  const bottom = 193
  const x = scale(xRange, left, right, xLog)
  const y = scale(yRange, bottom, top, yLog)
  return (
    <svg className="sft-plot" ref={svg} width="100%" height="249" role="img" aria-label={description}>
      {yTicks.map(v => (
        <g key={v}>
          <line x1={left} x2={right} y1={y(v)} y2={y(v)}
            stroke={v === 0 ? 'var(--text-muted)' : 'var(--chart-grid)'} />
          <text x={left - 8} y={y(v) + 4} textAnchor="end">{yFormat(v)}</text>
        </g>
      ))}
      {xTicks.map(v => <text key={v} x={x(v)} y={bottom + 25} textAnchor="middle">{xFormat(v)}</text>)}
      <text x={(left + right) / 2} y={bottom + 48} textAnchor="middle">{xTitle}</text>
      {children({ x, y, left, right, bottom })}
    </svg>
  )
}

function Curves({ axes: { x, y }, data, xs = steps }) {
  const points = values => values.map((v, i) => x(xs[i]) + ',' + y(v))
  const lines = Object.entries(data)
  return (
    <>
      {lines.map(([key, { min, max }]) => min && (
        <polygon key={key} fill={series[key].color} opacity=".11"
          points={[...points(min), ...points(max).reverse()].join(' ')} />
      ))}
      {lines.map(([key, { line, dashed }]) => (
        <g key={key}>
          <polyline stroke={series[key].color} strokeWidth="2.2" strokeLinejoin="round"
            fill="none" strokeDasharray={dashed ? '6 4' : undefined} points={points(line).join(' ')} />
          {line.map((v, i) => (xs !== entropySteps || i === line.length - 1) &&
            <Mark key={i} x={x(xs[i])} y={y(v)} item={series[key]} />)}
        </g>
      ))}
    </>
  )
}

export function RankInversion() {
  return (
    <div className="sft-pair">
      <div>
        <div className="sft-title">Qwen · pass@10</div>
        <Plot description="Mean pass@10 during GRPO. Qwen’s one-epoch model improves while the 5.8-epoch model falls sharply over the first 200 steps.">
          {axes => <Curves axes={axes} data={qwenScores} />}
        </Plot>
      </div>
      <div>
        <div className="sft-title">DeepSeek · pass@10</div>
        <Plot description="On a narrower vertical scale, all four DeepSeek curves stay between 80% and 90% pass@10."
          yRange={[.77, .95]} yTicks={[.8, .85, .9, .95]}>
          {axes => <Curves axes={axes} data={deepSeekScores} />}
        </Plot>
      </div>
      <Legend label="SFT epochs" data={qwenScores}
        note="Mean and range across three seeds · DeepSeek uses a narrower vertical scale." />
    </div>
  )
}

const sameReward = p => p ** 8 + (1 - p) ** 8
const probabilities = Array.from({ length: 201 }, (_, i) => i / 400)
const threshold = .082996 // lower solution of p^8 + (1-p)^8 = 0.5, rounded

export function RewardProbability() {
  const [rate, setRate] = useState(2)
  const id = useId()
  const p = rate / 100
  const same = sameReward(p) * 100
  return (
    <div className="sft-probability">
      <div className="sft-title">How often do all eight attempts get the same reward?</div>
      <div>One coding problem · Eight independent samples · Pass or fail</div>
      <Plot description="As the pass rate rises from zero to 50%, the probability of eight identical rewards falls from 100% to under 1%. It reaches 50% at a pass rate of about 8.3%."
        xTitle="Chance that one program passes" xRange={[0, .5]} xTicks={[0, .1, .2, .3, .4, .5]} xFormat={percent}
        yRange={[0, 1]} yTicks={[0, .25, .5, .75, 1]} top={36} left={44}>
        {({ x, y, left, right, bottom }) => {
          const curve = probabilities.map(v => x(v) + ',' + y(sameReward(v))).join(' ')
          return (
            <>
              <polygon points={`${left},${bottom} ${curve} ${right},${bottom}`} fill="var(--chart-blue)" opacity=".09" />
              <polyline points={curve} stroke="var(--chart-blue)" strokeWidth="2.6" fill="none" />
              <line x1={x(threshold)} x2={x(threshold)} y1="25" y2={bottom} stroke="currentColor" strokeDasharray="4 4" />
              <text x={x(threshold) + 5} y="18" fontWeight="600">50% at 8.3%</text>
              <circle cx={x(threshold)} cy={y(.5)} r="4" fill="currentColor" />
              <line x1={x(p)} x2={x(p)} y1={y(same / 100)} y2={bottom} stroke="var(--chart-rust)" strokeDasharray="3 3" />
              <circle cx={x(p)} cy={y(same / 100)} r="6" stroke="var(--page-reading)" strokeWidth="2" fill="var(--chart-rust)" />
            </>
          )
        }}
      </Plot>
      <label htmlFor={id}>Pass rate per attempt <span aria-hidden="true">{rate}%</span></label>
      <input id={id} type="range" min="0" max="50" step="0.1" value={rate} aria-valuetext={rate + '%'}
        onChange={e => setRate(e.currentTarget.valueAsNumber)} />
      <output htmlFor={id}>
        <b>{same.toFixed(1)}%</b> of groups get identical rewards. The remaining {(100 - same).toFixed(1)}% include both a pass and a failure.
      </output>
    </div>
  )
}

export function EntropyDynamics() {
  return (
    <div className="sft-pair">
      <div>
        <div className="sft-title">Minimum entropy during GRPO</div>
        <div className="sft-unit">Nats, log scale · Five problems</div>
        <Plot description="Minimum entropy falls over training for all five Qwen checkpoints. It drops most for the 5.8-epoch model. The DeepSeek average stays above all five curves."
          yLog yRange={[.001, .25]} yTicks={[.001, .003, .01, .03, .1]} yFormat={String} left={46}>
          {axes => <Curves axes={axes} data={duringRL} xs={entropySteps} />}
        </Plot>
      </div>
      <div>
        <div className="sft-title">Change in pass@10 after RL</div>
        <div className="sft-unit">Percentage points · 128 samples per problem</div>
        <Plot description="All five Qwen checkpoints lose ground in the separate evaluation, and all four DeepSeek checkpoints improve."
          xTitle="Entropy before RL (nats, log scale)" xRange={[.09, .5]} xLog xTicks={[.1, .15, .2, .3, .5]}
          yRange={[-.17, .05]} yTicks={[-.15, -.1, -.05, 0, .05]} yFormat={v => (v > 0 ? '+' : '') + Math.round(v * 100)}>
          {({ x, y }) => Object.entries(passChange).map(([model, changes]) => changes.map((v, i) => v != null &&
            <Mark key={model + i} x={x(beforeRL[model].line[i])} y={y(v)} size={4.5}
              item={model === 'qwen' ? series[epochs[i].toFixed(1)] : series.deepSeek} />))}
        </Plot>
      </div>
      <Legend label="Qwen SFT epochs" data={duringRL}
        note="The gray band spans all four DeepSeek checkpoints." />
    </div>
  )
}

export function EntropyLadder() {
  return (
    <div className="sft-ladder">
      <div className="sft-title">Mean entropy before RL (nats)</div>
      <Plot description="Qwen’s line starts above 0.18 nats at one epoch and stays below the cutoff for the four later checkpoints. DeepSeek’s line stays above the cutoff."
        xTitle="SFT epochs" xRange={[.9, 5.95]} xTicks={epochs} yRange={[0, .46]} yTicks={[0, .1, .2, .3, .4]} yFormat={String}>
        {axes => (
          <>
            <line x1={axes.left} x2={axes.right} y1={axes.y(.18)} y2={axes.y(.18)} stroke="currentColor" strokeDasharray="5 4" />
            <Curves axes={axes} data={beforeRL} xs={epochs} />
          </>
        )}
      </Plot>
      <Legend data={beforeRL} note="Shading shows how entropy varied across seeds.">
        <LineKey dash="5 4">Cutoff at 0.18 nats</LineKey>
      </Legend>
    </div>
  )
}

export function Interventions() {
  const { early, earlyKL, late, lateKL, smoothed } = interventions
  return (
    <div className="sft-pair">
      <div>
        <div className="sft-title">KL penalty · pass@10</div>
        <Plot description="Adding the KL penalty lowers the peak pass@10 of both the one-epoch and 5.8-epoch checkpoints.">
          {axes => (
            <>
              <Curves axes={axes} data={{ '1.0': early, '5.8': late }} />
              <Curves axes={axes} data={{ '1.0': { ...earlyKL, dashed: true }, '5.8': { ...lateKL, dashed: true } }} />
            </>
          )}
        </Plot>
      </div>
      <div>
        <div className="sft-title">Label smoothing · pass@10</div>
        <Plot description="Label smoothing lowers the peak of the 5.8-epoch run from 52.7% to 21.4%.">
          {axes => (
            <>
              <Curves axes={axes} data={{ '5.8': late }} />
              <Curves axes={axes} data={{ '5.8': { ...smoothed, dashed: true } }} />
            </>
          )}
        </Plot>
      </div>
      <Legend label="SFT epochs" data={{ '1.0': early, '5.8': late }}>
        <LineKey>Baseline</LineKey>
        <LineKey dash="6 4">With intervention</LineKey>
      </Legend>
    </div>
  )
}
