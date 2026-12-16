// No snapshot points at lines 0 ('for i'), 2 ('j = i - 1') or 5 ('j = j - 1').
export const insertionSortPseudocode = [
  'for i = 1 to n - 1',
  '  key = a[i]',
  '  j = i - 1',
  '  while j >= 0 and a[j] > key',
  '    a[j + 1] = a[j]',
  '    j = j - 1',
  '  a[j + 1] = key',
  'done',
]

/**
 * Insertion Sort using shifts, not swaps.
 *
 * @param {number[]} values left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* insertionSort(values) {
  const array = [...values]
  const n = array.length
  let comparisons = 0
  let writes = 0

  let held = null // the key, while it is out of the array

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    ...(held && { aux: [held] }),
    array: [...array],
    highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  for (let i = 1; i < n; i++) {
    const key = array[i]
    const prefix = { role: 'range', range: [0, i] }
    held = { label: 'key', values: [key], start: i, next: 0 }
    yield snapshot(1, `Take ${key} as the key.`, [prefix])

    let j = i - 1
    while (j >= 0) {
      comparisons++
      yield snapshot(3, `Compare ${array[j]} with the key ${key}.`, [
        prefix,
        { role: 'compare', indices: [j] },
      ])
      if (!(array[j] > key)) break
      array[j + 1] = array[j]
      writes++
      yield snapshot(4, `Shift ${array[j]} one place right.`, [
        prefix,
        { role: 'write', indices: [j + 1] },
      ])
      j--
    }

    held = null
    const moved = j + 1 !== i
    if (moved) {
      array[j + 1] = key
      writes++
    }
    yield snapshot(
      6,
      moved ? `Place the key ${key} into the gap.` : `The key ${key} is already in place.`,
      moved ? [prefix, { role: 'write', indices: [j + 1] }] : [prefix],
    )
  }

  yield snapshot(7, 'The array is sorted.', n > 0 ? [{ role: 'sorted', range: [0, n - 1] }] : [], true)
}
