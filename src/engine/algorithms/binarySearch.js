// No snapshot points at lines 1 ('low = 0, high = n - 1') or 2 ('while').
export const binarySearchPseudocode = [
  'sort a if it is not sorted',
  'low = 0, high = n - 1',
  'while low <= high',
  '  mid = floor((low + high) / 2)',
  '  if a[mid] == target: found',
  '  else if a[mid] < target: low = mid + 1',
  '  else: high = mid - 1',
  'not found',
]

/**
 * Binary Search. Sorts its own copy first if needed; that sort is not counted.
 *
 * @param {number[]} values left unchanged
 * @param {number} target required
 * @returns {Generator<import('../types.js').Snapshot>} throws on first use without a target
 */
export function* binarySearch(values, target) {
  if (!Number.isFinite(target)) {
    throw new Error(`Binary Search needs a numeric target, but got ${target}.`)
  }
  const wasSorted = values.every((value, i) => i === 0 || values[i - 1] <= value)
  const array = [...values].sort((a, b) => a - b)
  let comparisons = 0

  // Where the target is, or where it would go. For display only, so not counted.
  const matches = array.flatMap((value, i) => (value === target ? [i] : []))
  const targetMark =
    matches.length > 0
      ? { role: 'target', indices: matches }
      : { role: 'target', gap: array.filter((value) => value < target).length }

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights: [...highlights, targetMark],
    line,
    explanation,
    metrics: { comparisons },
    done,
  })

  if (!wasSorted) yield snapshot(0, 'Input sorted for Binary Search')

  let low = 0
  let high = array.length - 1
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const value = array[mid]
    const marks = [
      { role: 'range', range: [low, high] },
      { role: 'pointer', indices: [low], label: 'low' },
      { role: 'pointer', indices: [mid], label: 'mid' },
      { role: 'pointer', indices: [high], label: 'high' },
    ]
    yield snapshot(3, `Look at the middle value ${value} at position ${mid}.`, marks)

    comparisons++
    if (value === target) {
      yield snapshot(
        4,
        `Target ${target} found at position ${mid}.`,
        [...marks, { role: 'found', indices: [mid] }],
        true,
      )
      return
    }
    if (value < target) {
      yield snapshot(5, `${value} is less than ${target}, so search the right half.`, marks)
      low = mid + 1
    } else {
      yield snapshot(6, `${value} is greater than ${target}, so search the left half.`, marks)
      high = mid - 1
    }
  }

  yield snapshot(7, `Target ${target} was not found.`, [], true)
}
