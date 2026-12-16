// No snapshot points at line 1 ('for i').
export const kadanePseudocode = [
  'current = best = a[0]',
  'for i = 1 to n - 1',
  '  if a[i] > current + a[i]',
  '    current = a[i]',
  '  else current = current + a[i]',
  '  if current > best',
  '    best = current',
  'done',
]

/**
 * Kadane's algorithm: the largest sum of a contiguous, non-empty run of values.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* kadane(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let currentSum = n > 0 ? array[0] : 0
  let bestSum = currentSum
  let start = 0 // where the current run begins
  let best = [0, 0]

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights,
    line,
    explanation,
    metrics: { comparisons, currentSum, bestSum },
    done,
  })
  const marks = (end) => [
    { role: 'range', range: [start, end] },
    { role: 'best', range: [...best] },
  ]

  if (n > 0) yield snapshot(0, `Start with ${array[0]} as the current and best sum.`, marks(0))

  for (let i = 1; i < n; i++) {
    const value = array[i]
    comparisons++
    yield snapshot(2, `Is ${value} alone better than ${currentSum} + ${value}?`, [
      ...marks(i - 1),
      { role: 'compare', indices: [i] },
    ])
    if (value > currentSum + value) {
      currentSum = value
      start = i
      yield snapshot(3, `Yes: restart the current run at ${value}.`, marks(i))
    } else {
      currentSum += value
      yield snapshot(4, `No: extend the current run to ${currentSum}.`, marks(i))
    }

    comparisons++
    yield snapshot(5, `Is ${currentSum} larger than the best sum ${bestSum}?`, marks(i))
    if (currentSum > bestSum) {
      bestSum = currentSum
      best = [start, i]
      yield snapshot(6, `New best sum: ${bestSum}.`, marks(i))
    }
  }

  yield snapshot(
    7,
    n > 0
      ? `The largest sum is ${bestSum}, from position ${best[0]} to ${best[1]}.`
      : 'There are no values, so the sum is 0.',
    n > 0 ? [{ role: 'best', range: [...best] }] : [],
    true,
  )
}
