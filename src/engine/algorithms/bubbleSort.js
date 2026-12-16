// No snapshot points at lines 0 ('for pass'), 1 ('swapped = false'), 2 ('for i')
// or 5 ('swapped = true').
export const bubbleSortPseudocode = [
  'for pass = 0 to n - 2',
  '  swapped = false',
  '  for i = 0 to n - 2 - pass',
  '    if a[i] > a[i + 1]',
  '      swap a[i] and a[i + 1]',
  '      swapped = true',
  '  if not swapped: stop',
  'done',
]

/**
 * Bubble Sort with early exit and a shrinking inner loop.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* bubbleSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0
  let sortedFrom = n // indices from here to the end are in their final place

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights:
      sortedFrom < n ? [...highlights, { role: 'sorted', range: [sortedFrom, n - 1] }] : highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  for (let pass = 0; pass <= n - 2; pass++) {
    let swapped = false
    for (let i = 0; i <= n - 2 - pass; i++) {
      const left = array[i]
      const right = array[i + 1]
      const indices = [i, i + 1]
      comparisons++
      yield snapshot(3, `Compare ${left} and ${right}.`, [{ role: 'compare', indices }])
      if (left > right) {
        array[i] = right
        array[i + 1] = left
        writes += 2
        swapped = true
        yield snapshot(4, `Swap ${left} and ${right}.`, [{ role: 'swap', indices }])
      }
    }
    sortedFrom = swapped ? n - 1 - pass : 0
    yield snapshot(
      6,
      swapped
        ? `Pass ${pass + 1} done: ${array[sortedFrom]} is in its final place.`
        : 'No swaps in this pass, so the array is sorted.',
    )
    if (!swapped) break
  }

  sortedFrom = 0
  yield snapshot(7, 'The array is sorted.', [], true)
}
