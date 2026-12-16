// No snapshot points at lines 0 ('mergeSort'), 1 ('if lo >= hi'), 3 and 4 (the recursive calls)
// or 6 ('while').
export const mergeSortPseudocode = [
  'mergeSort(lo, hi)',
  '  if lo >= hi: return',
  '  mid = floor((lo + hi) / 2)',
  '  mergeSort(lo, mid)',
  '  mergeSort(mid + 1, hi)',
  '  copy a[lo..mid] to left, a[mid+1..hi] to right',
  '  while left and right both have values',
  '    if next left <= next right',
  '      a[k] = next left',
  '    else a[k] = next right',
  '  copy the remaining values back',
  'done',
]

/**
 * Top-down Merge Sort. Every element of a merged segment is written back.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* mergeSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0

  let buffers = null // the two temporary halves, during a merge

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    ...(buffers && { aux: buffers() }),
    array: [...array],
    highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  function* sort(lo, hi) {
    if (lo >= hi) return
    const mid = Math.floor((lo + hi) / 2)
    const segment = { role: 'range', range: [lo, hi] }
    yield snapshot(2, `Split positions ${lo} to ${hi} after position ${mid}.`, [segment])
    yield* sort(lo, mid)
    yield* sort(mid + 1, hi)

    const left = array.slice(lo, mid + 1)
    const right = array.slice(mid + 1, hi + 1)
    let l = 0
    let r = 0
    let k = lo
    buffers = () => [
      { label: 'left', values: left, start: lo, next: l },
      { label: 'right', values: right, start: mid + 1, next: r },
    ]
    yield snapshot(5, `Copy both halves of positions ${lo} to ${hi}.`, [segment])

    const place = (line, value) => {
      array[k] = value
      writes++
      return snapshot(line, `Write ${value} to position ${k}.`, [
        segment,
        { role: 'write', indices: [k++] },
      ])
    }

    while (l < left.length && r < right.length) {
      comparisons++
      yield snapshot(7, `Compare ${left[l]} (left) with ${right[r]} (right).`, [segment])
      if (left[l] <= right[r]) yield place(8, left[l++])
      else yield place(9, right[r++])
    }
    while (l < left.length) yield place(10, left[l++])
    while (r < right.length) yield place(10, right[r++])
    buffers = null
  }

  yield* sort(0, n - 1)
  yield snapshot(11, 'The array is sorted.', n > 0 ? [{ role: 'sorted', range: [0, n - 1] }] : [], true)
}
