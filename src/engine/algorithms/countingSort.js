export const countingSortPseudocode = [
  'for each value v in a',
  '  count[v] = count[v] + 1, keep the lowest and highest',
  'i = 0',
  'for v = lowest to highest',
  '  repeat count[v] times',
  '    a[i] = v, i = i + 1',
  'done',
]

/**
 * Counting Sort. It counts every value, then writes the counts out in order, over the input.
 * Only values that occur make a step, so a wide range costs time but no extra snapshots.
 *
 * @param {number[]} values whole numbers, left unchanged
 * @returns {Generator<import('../types.js').Snapshot>}
 */
export function* countingSort(values) {
  const array = [...values]
  const n = array.length
  const count = new Map()
  let comparisons = 0 // only to find the lowest and highest: values are never compared to order them
  let writes = 0
  let lowest = array[0]
  let highest = array[0]
  let written = 0

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    array: [...array],
    highlights: written > 0 ? [...highlights, { role: 'sorted', range: [0, written - 1] }] : highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  for (let i = 0; i < n; i++) {
    const v = array[i]
    if (i > 0) {
      comparisons += 2
      lowest = Math.min(lowest, v)
      highest = Math.max(highest, v)
    }
    count.set(v, (count.get(v) ?? 0) + 1)
    yield snapshot(1, `Count ${v}: seen ${count.get(v)} so far. Range ${lowest} to ${highest}.`, [
      { role: 'compare', indices: [i] },
    ])
  }

  for (let v = lowest; v <= highest; v++) {
    for (let k = count.get(v) ?? 0; k > 0; k--) {
      const i = written
      array[i] = v
      writes++
      written++
      yield snapshot(5, `Write ${v} at position ${i}.`, [{ role: 'write', indices: [i] }])
    }
  }

  yield snapshot(6, 'The array is sorted.', [], true)
}
