export const heapSortPseudocode = [
  'for i = n/2 - 1 down to 0: sift(i, n)',
  'for end = n - 1 down to 1',
  '  swap a[0] and a[end]',
  '  sift(0, end)',
  'sift(i, size):',
  '  child = the larger child of i',
  '  if a[child] <= a[i]: stop',
  '  swap a[i] and a[child], i = child',
  'done',
]

/**
 * Heap Sort with a max heap kept in the array itself: the children of i are 2i + 1 and 2i + 2.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* heapSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0
  let size = n // the heap is the first `size` values; the rest is sorted

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights: [
      ...highlights,
      ...(!done && size > 0 ? [{ role: 'range', range: [0, size - 1] }] : []),
      ...(size < n ? [{ role: 'sorted', range: [done ? 0 : size, n - 1] }] : []),
    ],
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  const swap = (a, b) => {
    ;[array[a], array[b]] = [array[b], array[a]]
    writes += 2
  }

  function* sift(i) {
    while (2 * i + 1 < size) {
      let child = 2 * i + 1
      if (child + 1 < size) {
        comparisons++
        const pair = [child, child + 1]
        if (array[child + 1] > array[child]) child++
        yield snapshot(5, `The larger child of ${array[i]} is ${array[child]}.`, [{ role: 'compare', indices: pair }])
      }
      comparisons++
      const stop = array[child] <= array[i]
      yield snapshot(
        6,
        stop ? `${array[child]} is not larger than ${array[i]}: stop here.` : `${array[child]} is larger than ${array[i]}.`,
        [{ role: 'compare', indices: [i, child] }],
      )
      if (stop) return
      swap(i, child)
      yield snapshot(7, `Swap ${array[child]} down and ${array[i]} up.`, [{ role: 'swap', indices: [i, child] }])
      i = child
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield snapshot(0, `Make a heap from position ${i} down.`, [{ role: 'pivot', indices: [i] }])
    yield* sift(i)
  }
  for (let end = n - 1; end >= 1; end--) {
    swap(0, end)
    size = end
    yield snapshot(2, `${array[end]} is the largest left: move it to position ${end}.`, [
      { role: 'swap', indices: [0, end] },
    ])
    yield* sift(0)
  }

  size = 0
  yield snapshot(8, 'The array is sorted.', [], true)
}
