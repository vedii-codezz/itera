// Three dynamic programs. Each fills a table one cell per step, then (knapsack, LCS) walks back
// through it. A cell that is not filled yet is null.

export const fibonacciPseudocode = ['f[0] = 0, f[1] = 1', 'for i = 2 to n', '  f[i] = f[i - 1] + f[i - 2]', 'return f[n]']

export const knapsackPseudocode = [
  'best[0][w] = 0 for every capacity w',
  'for each item i, for w = 0 to W',
  '  if item i does not fit: best[i][w] = best[i-1][w]',
  '  else best[i][w] = max(best[i-1][w], value + best[i-1][w - weight])',
  'walk back: item i was taken if the value changed from the row above',
  'done',
]

export const lcsPseudocode = [
  'row 0 and column 0 are 0',
  'for each letter a[i], for each letter b[j]',
  '  if a[i] == b[j]: table[i][j] = table[i-1][j-1] + 1',
  '  else table[i][j] = max(above, left)',
  'walk back from the corner, keeping the matched letters',
  'done',
]

const cell = (r, c) => `c${r}-${c}`
const mark = (role, ids) => ({ role, ids })

/** The shared state of a table: rows and columns have names, cells start empty. */
function table(rows, cols, metrics) {
  const cells = rows.map(() => cols.map(() => null))
  const snapshot = (line, explanation, highlights = [], done = false) => ({
    kind: 'table',
    data: { rows: [...rows], cols: [...cols], cells: cells.map((row) => [...row]) },
    highlights,
    line,
    explanation,
    metrics: { ...metrics },
    done,
  })
  return { cells, snapshot }
}

/** @param {{n: number}} input */
export function* fibonacci({ n }) {
  const metrics = { additions: 0, cells: 0 }
  const cols = Array.from({ length: n + 1 }, (_, i) => String(i))
  const { cells, snapshot } = table([''], cols, metrics)
  const f = cells[0]
  for (let i = 0; i <= Math.min(n, 1); i++) {
    f[i] = i
    metrics.cells++
    yield snapshot(0, `f[${i}] is ${i} by definition.`, [mark('fill', [cell(0, i)])])
  }
  for (let i = 2; i <= n; i++) {
    f[i] = f[i - 1] + f[i - 2]
    metrics.additions++
    metrics.cells++
    yield snapshot(2, `f[${i}] = ${f[i - 1]} + ${f[i - 2]} = ${f[i]}.`, [
      mark('fill', [cell(0, i)]),
      mark('compare', [cell(0, i - 1), cell(0, i - 2)]),
    ])
  }
  yield snapshot(3, `f[${n}] is ${f[n]}.`, [mark('found', [cell(0, n)])], true)
}

/** @param {{items: {weight: number, value: number}[], capacity: number}} input */
export function* knapsack({ items, capacity }) {
  const metrics = { comparisons: 0, cells: 0 }
  const rows = ['none', ...items.map(({ weight, value }) => `${weight}:${value}`)]
  const cols = Array.from({ length: capacity + 1 }, (_, w) => String(w))
  const { cells: best, snapshot } = table(rows, cols, metrics)

  for (let w = 0; w <= capacity; w++) {
    best[0][w] = 0
    metrics.cells++
  }
  yield snapshot(0, 'With no items, every capacity is worth 0.', [mark('fill', cols.map((_, w) => cell(0, w)))])

  for (const [index, { weight, value }] of items.entries()) {
    const i = index + 1
    for (let w = 0; w <= capacity; w++) {
      const leave = best[i - 1][w]
      metrics.cells++
      if (weight > w) {
        best[i][w] = leave
        yield snapshot(2, `Weight ${weight} does not fit in ${w}: keep ${leave}.`, [
          mark('fill', [cell(i, w)]),
          mark('compare', [cell(i - 1, w)]),
        ])
      } else {
        const take = value + best[i - 1][w - weight]
        metrics.comparisons++
        best[i][w] = Math.max(leave, take)
        yield snapshot(3, `Leave it: ${leave}. Take it: ${value} + ${best[i - 1][w - weight]} = ${take}.`, [
          mark('fill', [cell(i, w)]),
          mark('compare', [cell(i - 1, w), cell(i - 1, w - weight)]),
        ])
      }
    }
  }

  const path = []
  const taken = []
  let w = capacity
  for (let i = items.length; i >= 1; i--) {
    path.push(cell(i, w))
    const took = best[i][w] !== best[i - 1][w]
    if (took) taken.unshift(rows[i])
    yield snapshot(4, took ? `Item ${rows[i]} was taken.` : `Item ${rows[i]} was left.`, [mark('path', [...path])])
    if (took) w -= items[i - 1].weight
  }
  const total = best[items.length][capacity]
  yield snapshot(
    5,
    `Best value ${total}, taking ${taken.length > 0 ? taken.join(' and ') : 'nothing'}.`,
    [mark('path', path), mark('found', [cell(items.length, capacity)])],
    true,
  )
}

/** @param {{first: string, second: string}} input */
export function* lcs({ first, second }) {
  const metrics = { comparisons: 0, cells: 0 }
  const { cells: t, snapshot } = table(['', ...first], ['', ...second], metrics)

  for (let j = 0; j <= second.length; j++) t[0][j] = 0
  for (let i = 1; i <= first.length; i++) t[i][0] = 0
  metrics.cells = first.length + second.length + 1
  yield snapshot(0, 'An empty word shares nothing, so the edges are 0.')

  for (let i = 1; i <= first.length; i++) {
    for (let j = 1; j <= second.length; j++) {
      const a = first[i - 1]
      const b = second[j - 1]
      metrics.comparisons++
      metrics.cells++
      if (a === b) {
        t[i][j] = t[i - 1][j - 1] + 1
        yield snapshot(2, `${a} matches ${b}: diagonal + 1 = ${t[i][j]}.`, [
          mark('fill', [cell(i, j)]),
          mark('compare', [cell(i - 1, j - 1)]),
        ])
      } else {
        t[i][j] = Math.max(t[i - 1][j], t[i][j - 1])
        yield snapshot(3, `${a} is not ${b}: the larger of above and left is ${t[i][j]}.`, [
          mark('fill', [cell(i, j)]),
          mark('compare', [cell(i - 1, j), cell(i, j - 1)]),
        ])
      }
    }
  }

  const path = []
  let common = ''
  let i = first.length
  let j = second.length
  while (i > 0 && j > 0) {
    path.push(cell(i, j))
    const match = first[i - 1] === second[j - 1]
    if (match) common = first[i - 1] + common
    yield snapshot(4, match ? `Keep ${first[i - 1]} and go diagonally.` : 'Follow the larger neighbour.', [
      mark('path', [...path]),
    ])
    if (match) {
      i--
      j--
    } else if (t[i - 1][j] >= t[i][j - 1]) i--
    else j--
  }
  yield snapshot(
    5,
    common ? `The longest common subsequence is "${common}", length ${common.length}.` : 'The words share no letters.',
    [mark('path', path), mark('found', [cell(first.length, second.length)])],
    true,
  )
}
