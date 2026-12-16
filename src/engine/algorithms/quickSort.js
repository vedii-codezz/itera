// No snapshot points at lines 0 ('quickSort'), 1 ('if lo >= hi'), 3 ('for j')
// or 7 and 8 (the recursive calls).
export const quickSortPseudocode = [
  'quickSort(lo, hi)',
  '  if lo >= hi: return',
  '  pivot = a[hi], i = lo',
  '  for j = lo to hi - 1',
  '    if a[j] <= pivot',
  '      swap a[i] and a[j], i = i + 1',
  '  swap a[i] and a[hi]',
  '  quickSort(lo, i - 1)',
  '  quickSort(i + 1, hi)',
  'done',
]

/**
 * Quick Sort with Lomuto partition and the last element as pivot. Not stable.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* quickSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0
  const placed = [] // positions that hold their final value

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights:
      !done && placed.length > 0 ? [...highlights, { role: 'sorted', indices: [...placed] }] : highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  // A swap of an index with itself writes nothing.
  const swap = (a, b) => {
    if (a === b) return false
    ;[array[a], array[b]] = [array[b], array[a]]
    writes += 2
    return true
  }

  function* sort(lo, hi) {
    if (lo > hi) return
    if (lo === hi) {
      placed.push(lo)
      return
    }
    const pivot = array[hi]
    const segment = { role: 'range', range: [lo, hi] }
    const marks = [segment, { role: 'pivot', indices: [hi] }]
    yield snapshot(2, `Choose ${pivot}, the last value, as the pivot.`, marks)

    let i = lo
    for (let j = lo; j < hi; j++) {
      const value = array[j]
      comparisons++
      yield snapshot(4, `Compare ${value} with the pivot ${pivot}.`, [
        ...marks,
        { role: 'compare', indices: [j] },
      ])
      if (value <= pivot) {
        const swapped = swap(i, j)
        yield snapshot(
          5,
          swapped ? `Move ${value} to the small side.` : `${value} is already on the small side.`,
          swapped ? [...marks, { role: 'swap', indices: [i, j] }] : marks,
        )
        i++
      }
    }

    const swapped = swap(i, hi)
    placed.push(i)
    yield snapshot(
      6,
      `The pivot ${pivot} is in its final place.`,
      swapped ? [segment, { role: 'swap', indices: [i, hi] }] : [segment],
    )
    yield* sort(lo, i - 1)
    yield* sort(i + 1, hi)
  }

  yield* sort(0, n - 1)
  yield snapshot(9, 'The array is sorted.', n > 0 ? [{ role: 'sorted', range: [0, n - 1] }] : [], true)
}
