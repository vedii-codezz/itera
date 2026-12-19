import { describe, expect, test } from 'vitest'
import { structureInputs } from '../../data/structureInputs.js'
import { buildRun } from '../buildRun.js'
import { bstInsert, treeTraversals } from './trees.js'

const run = (generator, values) => buildRun(generator({ values })).snapshots

/** A plain object tree, to compare with. */
function reference(values) {
  let root = null
  const add = (node, v) => {
    if (!node) return { v }
    if (v < node.v) node.left = add(node.left, v)
    if (v > node.v) node.right = add(node.right, v)
    return node
  }
  for (const v of values) root = add(root, v)
  const walk = (node, order) => (node ? order(node, (n) => walk(n, order)) : [])
  const levels = []
  for (let level = root ? [root] : []; level.length; level = level.flatMap((n) => [n.left, n.right].filter(Boolean))) {
    levels.push(...level.map((n) => n.v))
  }
  return {
    pre: walk(root, (n, go) => [n.v, ...go(n.left), ...go(n.right)]),
    in: walk(root, (n, go) => [...go(n.left), n.v, ...go(n.right)]),
    post: walk(root, (n, go) => [...go(n.left), ...go(n.right), n.v]),
    level: levels,
  }
}

const inputs = {
  balanced: [8, 3, 10, 1, 6, 14, 4],
  'one side only': [1, 2, 3, 4, 5],
  duplicates: [5, 3, 5, 3, 7],
  'equal heights': [4, 2, 6, 1, 3, 5, 7],
  negative: [0, -5, 5],
  single: [1],
  empty: [],
}

describe.each(Object.entries(inputs))('%s', (_, values) => {
  test('each traversal matches a plain tree', () => {
    const snapshots = run(treeTraversals, values)
    const expected = reference(values)
    // The list just before the next order starts, or before the end.
    const lists = snapshots.flatMap((s, i) => {
      const next = snapshots[i + 1]
      return next && (next.done || (next.data.out.length === 0 && s.line !== next.line)) ? [s.data.out] : []
    })
    expect(snapshots.at(-1).done).toBe(true)
    if (values.length > 0) expect(lists).toEqual([expected.pre, expected.in, expected.post, expected.level])
  })

  test('insertion ends with every distinct value, in search-tree order', () => {
    const last = run(bstInsert, values).at(-1)
    expect(last.data.nodes.map((n) => n.value).sort((a, b) => a - b)).toEqual([...new Set(values)].sort((a, b) => a - b))
    expect(run(treeTraversals, values).at(-1).data.nodes).toEqual(expect.arrayContaining(last.data.nodes))
    for (const { value, left, right } of last.data.nodes) {
      if (left !== null) expect(left).toBeLessThan(value)
      if (right !== null) expect(right).toBeGreaterThan(value)
    }
  })
})

test('a new value appears only when the walk reaches its place', () => {
  const snapshots = run(bstInsert, [2, 1])
  expect(snapshots.map((s) => s.data.nodes.length)).toEqual([1, 1, 2, 2])
  expect(snapshots.at(-1).metrics).toEqual({ comparisons: 1, writes: 2 })
})

test('the largest inputs stay within the cap, with frozen, repeatable snapshots', () => {
  const { value } = structureInputs['tree-values'].parse(structureInputs['tree-values'].presets.find((p) => p.id === 'largest').fields)
  for (const generator of [treeTraversals, bstInsert]) {
    const { snapshots, truncated } = buildRun(generator(value))
    expect(truncated).toBe(false)
    expect(snapshots).toEqual(buildRun(generator(value)).snapshots)
    expect(snapshots.every((s) => Object.isFrozen(s.data.nodes))).toBe(true)
  }
})

test.each(['', 'a', '100', '-100', Array(16).fill(1).join(' ')])('rejects "%s"', (values) => {
  expect(structureInputs['tree-values'].parse({ values }).errors.values).toMatch(/\S/)
})
