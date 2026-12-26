import { edges } from './landscape.js'

// Label centres on the five reference canvases, from phone to desktop.
// The two sides widen before adjacent work links move onto the same row.
const canvases = [[360, 490], [510, 492], [640, 465], [700, 456], [1000, 560]]
const positions = {
  'rl-core':        [[92, 54], [123, 54], [151, 56], [138, 82], [183, 120]],
  'n-entropy':      [[110, 91], [170, 91], [238, 90], [275, 60], [373, 75]],
  'n-scout':        [[70, 143], [83, 143], [79, 139], [76, 157], [110, 201]],
  'n-critic':       [[103, 196], [154, 196], [213, 188], [225, 157], [294, 201]],
  'embodied-core':  [[62, 281], [76, 278], [82, 267], [86, 267], [118, 332]],
  'n-compile':      [[95, 337], [117, 336], [153, 320], [181, 318], [273, 390]],
  'fm':             [[169, 239], [238, 238], [310, 230], [340, 214], [490, 249]],
  'n-oblora':       [[247, 83], [309, 89], [381, 90], [413, 85], [596, 105]],
  'uq':             [[260, 42], [381, 45], [500, 49], [543, 50], [791, 69]],
  'n-thesis':       [[270, 136], [382, 143], [480, 148], [522, 145], [747, 175]],
  'normalizing-flows': [[287, 191], [434, 201], [555, 199], [605, 197], [882, 239]],
  'vi':             [[260, 280], [366, 277], [461, 258], [505, 253], [734, 313]],
  'genmod':         [[281, 321], [405, 319], [514, 300], [569, 295], [815, 360]],
  'n-fmlm':         [[230, 363], [324, 364], [417, 345], [466, 341], [693, 412]],
  'flow-matching':  [[278, 425], [412, 416], [538, 385], [600, 369], [887, 431]],
  'graph-ml':       [[117, 395], [185, 382], [261, 339], [299, 319], [445, 370]],
  'n-scgrt':        [[156, 447], [235, 435], [302, 396], [344, 382], [495, 445]],
}

// Each pair of outlines shares SVG commands and control points in the same
// order. This lets the boundaries change shape without moving groups around.
const outlines = {
  rl: [
    'M13,70 C28,26 80,3 124,21 S188,94 159,148 C134,195 127,230 78,220 S3,177 8,136 C11,109 1,102 13,70Z',
    'M40,112 C100,30 162,48 242,39 S405,-1 450,53 C490,102 451,183 393,236 S257,287 175,277 C62,265 -53,222 40,112Z',
  ],
  embodied: [
    'M20,249 C58,208 92,240 129,273 S171,368 120,369 C69,370 30,342 14,313 S-3,275 20,249Z',
    'M49,303 C99,237 205,251 284,298 S381,410 319,444 C255,478 173,425 97,409 S2,365 49,303Z',
  ],
  probml: [
    'M181,65 C199,19 259,-5 302,18 S357,90 348,134 C339,180 360,206 322,224 S236,218 223,172 C211,129 160,123 181,65Z',
    'M516,85 C551,31 615,50 690,26 S863,4 921,69 C983,139 1023,240 956,285 S799,293 733,248 C665,202 460,173 516,85Z',
  ],
  graphml: [
    'M73,381 C97,350 135,358 179,395 S218,461 181,476 C143,491 104,460 84,439 S53,407 73,381Z',
    'M375,375 C410,309 479,306 520,357 S610,439 558,482 C513,519 474,506 425,475 S347,428 375,375Z',
  ],
  generative: [
    'M170,289 C207,237 293,228 329,267 C363,304 366,411 324,454 C290,489 230,463 189,415 S141,330 170,289Z',
    'M567,331 C620,267 769,245 897,278 C989,301 1024,404 965,471 C915,529 815,538 725,494 S514,395 567,331Z',
  ],
}

// Signed offsets from a straight line, as a fraction of the edge length.
const phoneBends = {
  'fm:n-compile': .11, 'fm:n-entropy': .25, 'fm:n-oblora': -.105,
  'n-thesis:vi': .32, 'n-scout:embodied-core': .37,
  'n-critic:rl-core': 0, 'genmod:vi': -.295, 'n-scout:rl-core': -.29,
  'n-critic:embodied-core': .06, 'flow-matching:genmod': .47,
  'normalizing-flows:flow-matching': -.48, 'vi:normalizing-flows': .18,
  'graph-ml:n-scgrt': .16, 'fm:n-fmlm': .375, 'n-fmlm:flow-matching': .495,
}
const desktopBends = {
  'fm:n-compile': .14, 'fm:n-entropy': .1, 'fm:n-oblora': -.05, 'n-thesis:vi': .087,
  'genmod:vi': -.22, 'flow-matching:genmod': .21,
  'normalizing-flows:flow-matching': -.38, 'vi:normalizing-flows': .11,
  'graph-ml:n-scgrt': .115, 'fm:n-fmlm': -.135, 'n-fmlm:flow-matching': .32,
}

// Route around opposite sides of the stacked labels on the phone canvas.
const phoneCurves = {
  'n-thesis:vi': [[105, 220], [298, 188]],
  'normalizing-flows:flow-matching': [[353, 256], [368, 390]],
}

const mix = (a, b, t) => a + (b - a) * t

function interpolate(width, stops) {
  if (width <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    const [to, end] = stops[i]
    if (width <= to) {
      const [from, start] = stops[i - 1]
      return mix(start, end, (width - from) / (to - from))
    }
  }
  return stops.at(-1)[1]
}

function labelPosition(id, width, height) {
  // The two green project labels share a row as soon as they fit side by side.
  const wideStart = id === 'n-scout' || id === 'n-critic' ? 700 : 720
  return [width, height].map((extent, axis) => {
    const [phone, narrow, medium, wide, desktop] = positions[id].map(
      (point, i) => point[axis] / canvases[i][axis]
    )
    return extent * interpolate(width, [
      [355, phone], [510, narrow], [605, medium], [640, medium],
      [666, axis === 0 ? wide : medium], [wideStart, wide], [828, desktop],
    ])
  })
}

function outline([phone, desktop], width, height) {
  const t = interpolate(width, [[355, 0], [810, 1]])
  const pair = /(-?\d+),(-?\d+)/g
  const target = desktop.matchAll(pair)
  return phone.replace(pair, (_, x, y) => {
    const [, dx, dy] = target.next().value
    return mix(x / 360, dx / 1000, t) * width + ',' + mix(y / 490, dy / 560, t) * height
  })
}

function connector([from, to], index, points, width, height) {
  const [x1, y1] = points[from]
  const [x2, y2] = points[to]
  const key = from + ':' + to
  const fallback = [.1, -.14, .084, -.05][index % 4]
  const bend = interpolate(width, [
    [355, phoneBends[key] ?? fallback],
    // Keep the deeper arc while the project and Flow Matching are stacked.
    ...(key === 'n-fmlm:flow-matching' ? [[640, .444]] : []),
    [828, desktopBends[key] ?? fallback],
  ])
  const x = (x1 + x2) / 2 - (y2 - y1) * bend
  const y = (y1 + y2) / 2 + (x2 - x1) * bend
  const start = `M${x1} ${y1}`
  const end = ` ${x2} ${y2}`
  // Blend the phone curves into the equivalent quadratic at 680px.
  if (phoneCurves[key] && width < 680) {
    const t = interpolate(width, [[355, 0], [680, 1]])
    const [first, last] = phoneCurves[key]
    const control = ([phoneX, phoneY], [px, py]) => [
      mix(phoneX / 360 * width, mix(px, x, 2 / 3), t),
      mix(phoneY / 490 * height, mix(py, y, 2 / 3), t),
    ].join(' ')
    return start + 'C' + control(first, points[from]) + ' ' + control(last, points[to]) + end
  }
  return start + `Q${x} ${y}` + end
}

export function atlasLayout(width) {
  const at = stops => interpolate(width, stops)
  const height = at([[285, 448], [355, 482], [450, 500], [640, 465], [775, 434], [928, 519.68]])
  const points = Object.fromEntries(Object.keys(positions).map(id => [id, labelPosition(id, width, height)]))
  const regions = Object.fromEntries(Object.entries(outlines).map(
    ([id, paths]) => [id, outline(paths, width, height)]
  ))
  const lines = edges.map((edge, i) => connector(edge, i, points, width, height))
  const style = {
    height,
    '--area-size': at([[285, 11.5], [355, 12.2], [435, 12.7], [640, 13.6], [780, 13.92], [828, 14.08], [928, 15.776]]) + 'px',
    '--work-size': at([[285, 11.15], [355, 11.7], [435, 12.3], [640, 13.15], [840, 13.28], [928, 14.48]]) + 'px',
    '--area-padding': at([[355, .315], [625, .405], [828, .42]]) + 'em ' + at([[285, .34], [355, .62], [620, .76], [828, .87]]) + 'em',
    '--work-padding': at([[355, .33], [650, .43], [828, .46]]) + 'em ' + at([[285, .33], [355, .67], [620, .81], [828, 1]]) + 'em',
  }
  return { height, points, regions, lines, style }
}
