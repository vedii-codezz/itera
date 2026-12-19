import { describe, expect, test } from 'vitest'
import { layoutStructure } from '../components/structureLayout.js'
import { structureInputs } from '../data/structureInputs.js'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { buildRun } from './buildRun.js'
import { algorithms, featured } from './registry.js'

// The only algorithms documented to set Snapshot.aux (docs/DATA_MODEL.md).
const usesAux = ['insertion', 'merge']
const inputs = [[29, 10, 41, 7, 33, 18, 3, 26], [3, 7, 11], [5, 5, 5], [-4, 0, -9], [4], []]
const defaultTarget = (entry, values) => (entry.needsTarget ? (values[0] ?? 0) : undefined)

test('states both Quick Sort space bounds', () => {
  expect(algorithms.find((a) => a.id === 'quick').complexity.space).toBe('O(log n) average, O(n) worst case')
})

test('lists the algorithms in SPEC order, the first six on the Landing page', () => {
  expect(algorithms.map((a) => a.id)).toEqual([
    'bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane', 'selection', 'heap-sort', 'counting-sort',
    'stack', 'queue', 'singly-linked-list',
    'hash-chaining', 'two-sum',
    'fibonacci', 'knapsack-01', 'lcs',
    'tree-traversals', 'bst-insert',
    'bfs', 'dfs', 'dijkstra',
  ])
  expect(featured.map((a) => a.id)).toEqual(['bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane'])
})

test('every algorithm has a Library sketch', () => {
  for (const { id } of algorithms) expect(algorithmSketches[id], id).toBeDefined()
})

describe.each(algorithms.filter((a) => !a.input))('registry entry $id', (entry) => {
  test('has the Algorithm Library text, and stable and in-place for sorts only', () => {
    for (const key of ['about', 'useWhen', 'avoidWhen']) expect(entry[key]).toMatch(/\S/)
    const type = entry.category === 'sorting' ? 'boolean' : 'undefined'
    expect(typeof entry.stable).toBe(type)
    expect(typeof entry.inPlace).toBe(type)
  })

  test('has a name, category, summary, complexity, pseudocode, metrics and input rules', () => {
    expect(entry.name).toEqual(expect.any(String))
    expect(['sorting', 'searching', 'array']).toContain(entry.category)
    expect(entry.summary).not.toBe('')
    expect(Object.keys(entry.complexity)).toEqual(['best', 'average', 'worst', 'space'])
    for (const value of Object.values(entry.complexity)) expect(value).toMatch(/^O\(/)
    expect(entry.pseudocode.length).toBeGreaterThan(0)
    expect(entry.metrics).toContain('comparisons')
    expect(entry.needsTarget).toEqual(expect.any(Boolean))
    expect(entry.requiresSorted).toEqual(expect.any(Boolean))
  })

  test('runs through buildRun, ends done and stays inside the array', () => {
    for (const values of inputs) {
      const { snapshots, truncated } = buildRun(entry.run(values, defaultTarget(entry, values)))
      expect(truncated).toBe(false)
      expect(snapshots.at(-1).done).toBe(true)
      for (const s of snapshots) {
        expect(Object.keys(s.metrics)).toEqual(entry.metrics)
        expect(entry.pseudocode[s.line]).toBeDefined()
        for (const index of s.highlights.flatMap((h) => [...(h.indices ?? []), ...(h.range ?? [])])) {
          expect(index).toBeGreaterThanOrEqual(0)
          expect(index).toBeLessThan(values.length)
        }
        for (const { gap } of s.highlights.filter((h) => h.gap !== undefined)) {
          expect(gap).toBeGreaterThanOrEqual(0)
          expect(gap).toBeLessThanOrEqual(values.length)
        }
        if (!usesAux.includes(entry.id)) expect(s).not.toHaveProperty('aux')
      }
    }
  })

  test('needs a target exactly when it says so', () => {
    const start = () => buildRun(entry.run([2, 1]))
    if (entry.needsTarget) expect(start).toThrow(/needs a numeric target/)
    else expect(start).not.toThrow()
  })
})

describe.each(algorithms.filter((a) => a.input))('registry entry $id', (entry) => {
  const { presets, parse } = structureInputs[entry.input]

  test('has the Library text, complexity, pseudocode, metrics and an input kind', () => {
    for (const key of ['name', 'summary', 'about', 'useWhen', 'avoidWhen']) expect(entry[key]).toMatch(/\S/)
    expect(Object.keys(entry.complexity)).toEqual(['best', 'average', 'worst', 'space'])
    expect(entry.pseudocode.length).toBeGreaterThan(0)
    expect(entry.metrics.length).toBeGreaterThan(0)
  })

  test.each(presets)('runs the $name preset: frozen, deterministic, within the cap, ends done', ({ fields }) => {
    const { ok, value } = parse(fields)
    expect(ok).toBe(true)
    const { snapshots, truncated } = buildRun(entry.run(value))
    expect(truncated).toBe(false)
    expect(snapshots).toEqual(buildRun(entry.run(value)).snapshots)
    expect(snapshots.map((s) => s.done).indexOf(true)).toBe(snapshots.length - 1)
    for (const s of snapshots) {
      expect(Object.isFrozen(s) && Object.isFrozen(s.data) && Object.isFrozen(s.highlights)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(entry.metrics)
      expect(entry.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
      for (const width of [320, 900]) {
        const { items, height } = layoutStructure(s, width)
        expect(height).toBeGreaterThan(0)
        for (const item of Object.values(items)) expect(item.type).toMatch(/^(box|node|line)$/)
      }
    }
  })
})
