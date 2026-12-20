// Fixed inputs, so runs are repeatable. Mirrors the table in docs/DATA_MODEL.md.

/** @type {import('../engine/types.js').Preset[]} */
export const presets = [
  { id: 'random', name: 'Random', values: [64, 36, 82, 48, 95, 59, 26, 72, 42, 88, 54, 32], target: 26 },
  { id: 'sorted', name: 'Sorted', values: [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47], target: 31 },
  { id: 'reversed', name: 'Reversed', values: [47, 43, 39, 35, 31, 27, 23, 19, 15, 11, 7, 3], target: 11 },
  { id: 'nearly-sorted', name: 'Nearly sorted', values: [4, 8, 15, 12, 19, 23, 27, 35, 31, 39, 42, 46], target: 23 },
  { id: 'few-unique', name: 'Few unique', values: [5, 20, 12, 5, 20, 12, 5, 12, 20, 5, 12, 20], target: 12 },
  { id: 'all-equal', name: 'All equal', values: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15], target: 15 },
  { id: 'mixed-signs', name: 'Mixed signs', values: [-2, 11, -4, 13, -5, 2, -8, 6, -1, 9, -7, 4], target: 13 },
  // The target is deliberately missing, to show a not-found search.
  { id: 'small', name: 'Small', values: [9, 4, 17, 2, 12], target: 8 },
]
