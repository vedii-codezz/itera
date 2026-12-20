// Pure: the hero's five demos. It only runs the engine's algorithms and describes their snapshots.
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'

export const DEMOS = [
  { id: 'bubble', label: 'Bubble', name: 'Bubble Sort' },
  { id: 'quick', label: 'Quick', name: 'Quick Sort' },
  { id: 'merge', label: 'Merge', name: 'Merge Sort' },
  { id: 'binary-search', label: 'Binary Search', name: 'Binary Search' },
  { id: 'tree-traversals', label: 'Tree Traversal', name: 'Tree Traversal' },
]

/** The design guide's values. Phones show the first eight: fewer bars rather than smaller labels. */
export const VALUES = [12, 27, 18, 46, 31, 40, 21, 53, 9, 60, 34, 47]
export const TREE_VALUES = [31, 18, 46, 12, 27, 40, 53]

export function shuffle(values, random = Math.random) {
  const out = [...values]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** A demo's starting data. Binary Search needs sorted values and a target that is among them. */
export function demoInput(id, values, size) {
  if (id === 'tree-traversals') return { values: values ?? TREE_VALUES }
  const list = values ?? VALUES.slice(0, size)
  if (id !== 'binary-search') return { values: list }
  const sorted = [...list].sort((a, b) => a - b)
  // The design guide's example where it is there, else a value towards the right.
  return { values: sorted, target: values ? list[0] : sorted[Math.floor(sorted.length * 0.7)] }
}

export function demoRun(id, { values, target }) {
  const { run } = algorithms.find((a) => a.id === id)
  return buildRun(id === 'tree-traversals' ? run({ values }) : run(values, target)).snapshots
}

/**
 * Which id stands in each slot, so that a value keeps its particles when it moves. Merge Sort writes over
 * values, so for a while one value can stand twice: the spare slot takes the id that is left.
 *
 * @param {{ids: number[], values: number[]}|null} before
 * @param {number[]} values
 * @returns {number[]} a permutation of 0 to n - 1
 */
export function assignIds(before, values) {
  if (!before || before.values.length !== values.length) return values.map((_, i) => i)
  const ids = values.map((value, i) => (before.values[i] === value ? before.ids[i] : null))
  const used = new Set(ids)
  values.forEach((value, i) => {
    if (ids[i] !== null) return
    const from = before.values.findIndex((v, j) => v === value && !used.has(before.ids[j]))
    if (from >= 0) used.add((ids[i] = before.ids[from]))
  })
  const spare = before.ids.filter((id) => !used.has(id))
  return ids.map((id) => id ?? spare.shift())
}

const indices = (snapshot, ...roles) => snapshot.highlights.filter((h) => roles.includes(h.role)).flatMap((h) => h.indices ?? [])

/** The colour of each slot of an array snapshot. */
export function barRoles(snapshot) {
  const active = new Set(indices(snapshot, 'compare', 'swap', 'write', 'found'))
  const range = snapshot.highlights.find((h) => h.role === 'range')?.range
  // Binary Search marks its middle value with a pointer.
  for (const h of snapshot.highlights) if (h.label === 'mid') h.indices.forEach((i) => active.add(i))
  const searching = snapshot.highlights.some((h) => h.role === 'target')
  return snapshot.array.map((_, i) => {
    if (active.has(i)) return 'champagne'
    return searching && range && (i < range[0] || i > range[1]) ? 'dim' : 'mint'
  })
}

/** The step in plain words. */
export function stepText(snapshot) {
  if (snapshot.kind) return snapshot.explanation
  for (const [role, verb] of [['swap', 'Swapping'], ['compare', 'Comparing']]) {
    const [a, b] = indices(snapshot, role).map((i) => snapshot.array[i])
    if (b !== undefined) return `${verb} ${a} and ${b}`
  }
  return snapshot.explanation
}
