import { describe, expect, test } from 'vitest'
import { structureInputs } from '../../data/structureInputs.js'
import { buildRun } from '../buildRun.js'
import { bfs, dfs, dijkstra } from './graphs.js'

const graph = (kind, edges, start = 'A') => structureInputs[kind].parse({ edges, start }).value
const run = (generator, input) => buildRun(generator(input)).snapshots

/** Shortest distances by relaxing every edge until nothing changes. */
function distances({ vertices, edges, start }, weightOf = (e) => e.weight) {
  const dist = Object.fromEntries(vertices.map((v) => [v, v === start ? 0 : null]))
  for (let round = 0; round < vertices.length; round++) {
    for (const edge of edges) {
      for (const [from, to] of [[edge.a, edge.b], [edge.b, edge.a]]) {
        if (dist[from] !== null && (dist[to] === null || dist[from] + weightOf(edge) < dist[to])) dist[to] = dist[from] + weightOf(edge)
      }
    }
  }
  return dist
}
const reachable = (input) => Object.entries(distances(input, () => 1)).flatMap(([v, d]) => (d === null ? [] : [v]))

const plain = {
  tree: 'A-B, A-C, B-D, B-E, C-F',
  cycle: 'A-B, B-C, C-D, D-A',
  disconnected: 'A-B, C-D, E',
  'one vertex': 'A',
}

describe.each(Object.entries(plain))('%s graph', (_, edges) => {
  const input = graph('graph', edges)

  test('BFS visits everything reachable once, nearest first', () => {
    const { order } = run(bfs, input).at(-1).data
    expect([...order].sort()).toEqual(reachable(input).sort())
    const steps = distances(input, () => 1)
    expect(order.map((v) => steps[v])).toEqual(order.map((v) => steps[v]).sort((a, b) => a - b))
  })

  test('DFS visits everything reachable once, each next to an earlier one', () => {
    const { order } = run(dfs, input).at(-1).data
    expect([...order].sort()).toEqual(reachable(input).sort())
    order.slice(1).forEach((v, i) => {
      const earlier = order.slice(0, i + 1)
      expect(input.edges.some(({ a, b }) => (a === v && earlier.includes(b)) || (b === v && earlier.includes(a)))).toBe(true)
    })
  })
})

describe('Dijkstra', () => {
  test.each([
    'A-B:4, A-C:1, C-B:2, B-D:5, C-D:8',
    'A-B:0, B-C:0, A-C:3',
    'A-B:7, C-D:2',
    'A-B:5, B-C:5, A-D:5, D-C:5',
    'A',
  ])('agrees with relaxing until stable on "%s"', (edges) => {
    const input = graph('weighted-graph', edges)
    const last = run(dijkstra, input).at(-1)
    expect(last.data.dist).toEqual(distances(input))
    expect(last.done).toBe(true)
  })

  test('says which vertices cannot be reached', () => {
    expect(run(dijkstra, graph('weighted-graph', 'A-B:7, C-D:2')).at(-1).explanation).toContain('C, D cannot be reached.')
  })
})

test('the largest graphs stay within the cap, with frozen, repeatable snapshots', () => {
  for (const [generator, kind] of [[bfs, 'graph'], [dfs, 'graph'], [dijkstra, 'weighted-graph']]) {
    const { value } = structureInputs[kind].parse(structureInputs[kind].presets.find((p) => p.id === 'largest').fields)
    expect(value.vertices).toHaveLength(12)
    const { snapshots, truncated } = buildRun(generator(value))
    expect(truncated).toBe(false)
    expect(snapshots).toEqual(run(generator, value))
    expect(snapshots.every((s) => Object.isFrozen(s.data.edges))).toBe(true)
  }
})

test.each([
  ['graph', '', 'A', 'edges'],
  ['graph', 'A-B-C', 'A', 'edges'],
  ['graph', 'A-A', 'A', 'edges'],
  ['graph', 'A-B, B-A', 'A', 'edges'],
  ['graph', 'A-B:3', 'A', 'edges'],
  ['graph', 'A-B', 'Z', 'start'],
  ['graph', 'A,B,C,D,E,F,G,H,I,J,K,L,M', 'A', 'edges'],
  ['weighted-graph', 'A-B', 'A', 'edges'],
  ['weighted-graph', 'A-B:-1', 'A', 'edges'],
  ['weighted-graph', 'A-B:100', 'A', 'edges'],
])('%s input "%s" from %s is rejected', (kind, edges, start, field) => {
  expect(structureInputs[kind].parse({ edges, start }).errors[field]).toMatch(/\S/)
})
