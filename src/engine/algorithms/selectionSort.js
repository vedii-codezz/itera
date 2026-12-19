export const selectionSortPseudocode = [
  'for i = 0 to n - 2',
  '  smallest = i',
  '  for j = i + 1 to n - 1',
  '    if a[j] < a[smallest]: smallest = j',
  '  swap a[i] and a[smallest]',
  'done',
]

/**
 * Selection Sort. Not stable: the swap can carry a value past an equal one.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* selectionSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0
  let sorted = 0 // how many values at the start are in their final place

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights: sorted > 0 ? [...highlights, { role: 'sorted', range: [0, sorted - 1] }] : highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  for (let i = 0; i <= n - 2; i++) {
    let smallest = i
    yield snapshot(1, `Look for the smallest value from position ${i} on. Start with ${array[i]}.`, [
      { role: 'pivot', indices: [smallest] },
    ])
    for (let j = i + 1; j < n; j++) {
      comparisons++
      const better = array[j] < array[smallest]
      const text = better
        ? `${array[j]} is smaller than ${array[smallest]}: it is the new smallest.`
        : `${array[j]} is not smaller than ${array[smallest]}.`
      if (better) smallest = j
      yield snapshot(3, text, [
        { role: 'pivot', indices: [smallest] },
        { role: 'compare', indices: [j] },
      ])
    }
    const value = array[smallest]
    const moved = smallest !== i
    if (moved) {
      array[smallest] = array[i]
      array[i] = value
      writes += 2
    }
    sorted = i + 1
    yield snapshot(
      4,
      moved ? `Swap ${value} into position ${i}.` : `${value} is already in position ${i}.`,
      moved ? [{ role: 'swap', indices: [i, smallest] }] : [],
    )
  }

  sorted = n
  yield snapshot(5, 'The array is sorted.', [], true)
}
