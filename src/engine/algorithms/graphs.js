// Breadth-first search, depth-first search and Dijkstra on an undirected graph. Neighbours are taken
// in name order, so a run is the same every time.

export const bfsPseudocode = [
  'queue = [start], mark start',
  'while the queue is not empty',
  '  v = take the front of the queue',
  '  for each neighbour n of v',
  '    if n is not marked: mark it, add it to the queue',
  'done',
]

export const dfsPseudocode = [
  'dfs(v): mark v',
  '  for each neighbour n of v',
  '    if n is not marked: dfs(n)',
  '  no neighbours left: go back',
  'done',
]

export const dijkstraPseudocode = [
  'dist[start] = 0, every other dist = infinity',
  'while an unsettled vertex has a finite dist',
  '  v = the unsettled vertex with the smallest dist: settle it',
  '  for each unsettled neighbour n of v',
  '    if dist[v] + weight < dist[n]: dist[n] = dist[v] + weight',
  'done',
]

const vertex = (name) => `v${name}`
const byName = (a, b) => a.localeCompare(b, 'en', { numeric: true })

/** Each vertex's neighbours, with the edge that leads there. */
function adjacency(vertices, edges) {
  const near = new Map(vertices.map((v) => [v, []]))
  edges.forEach(({ a, b, weight }, i) => {
    near.get(a).push({ to: b, edge: `e${i}`, weight })
    near.get(b).push({ to: a, edge: `e${i}`, weight })
  })
  for (const list of near.values()) list.sort((x, y) => byName(x.to, y.to))
  return near
}

/** The state every graph run shares; `extra` is read at each snapshot. */
function walk({ vertices, edges }, metrics, extra) {
  const order = []
  const tree = [] // the edges that first reached (or best reach) a vertex
  const snapshot = (line, explanation, highlights = [], done = false) => {
    const used = tree.filter(Boolean)
    // A step's own marks come last, so they win over the tree edges.
    return {
      kind: 'graph',
      data: { vertices: [...vertices], edges: edges.map((e) => ({ ...e })), order: [...order], ...extra() },
      highlights: [...(used.length > 0 ? [{ role: 'path', ids: [...used] }] : []), ...highlights],
      line,
      explanation,
      metrics: { ...metrics },
      done,
    }
  }
  return { near: adjacency(vertices, edges), order, tree, snapshot }
}

const unreached = (vertices, reached) => {
  const missed = vertices.filter((v) => !reached.has(v))
  return missed.length === 0 ? '' : ` ${missed.join(', ')} cannot be reached.`
}

/** @param {{vertices: string[], edges: {a: string, b: string}[], start: string}} input */
export function* bfs(input) {
  const { vertices, start } = input
  const metrics = { visits: 0, comparisons: 0 }
  const queue = [start]
  const marked = new Set([start])
  const { near, order, tree, snapshot } = walk(input, metrics, () => ({ queue: [...queue] }))

  yield snapshot(0, `Start at ${start}.`, [{ role: 'enqueue', ids: [vertex(start)] }])
  while (queue.length > 0) {
    const v = queue.shift()
    order.push(v)
    metrics.visits++
    yield snapshot(2, `Visit ${v}, the front of the queue.`, [{ role: 'visit', ids: [vertex(v)] }])
    for (const { to, edge } of near.get(v)) {
      metrics.comparisons++
      if (marked.has(to)) continue
      marked.add(to)
      queue.push(to)
      tree.push(edge)
      yield snapshot(4, `${to} is new: add it to the queue.`, [
        { role: 'visit', ids: [vertex(v)] },
        { role: 'enqueue', ids: [vertex(to), edge] },
      ])
    }
  }
  yield snapshot(5, `Done: ${order.join(', ')}.${unreached(vertices, marked)}`, [], true)
}

/** @param {{vertices: string[], edges: {a: string, b: string}[], start: string}} input */
export function* dfs(input) {
  const { vertices, start } = input
  const metrics = { visits: 0, comparisons: 0 }
  const path = [] // from the start to where the search is now
  const marked = new Set()
  const { near, order, tree, snapshot } = walk(input, metrics, () => ({ stack: [...path] }))

  function* search(v) {
    marked.add(v)
    path.push(v)
    order.push(v)
    metrics.visits++
    yield snapshot(0, `Visit ${v}.`, [{ role: 'visit', ids: [vertex(v)] }])
    for (const { to, edge } of near.get(v)) {
      metrics.comparisons++
      if (marked.has(to)) continue
      tree.push(edge)
      yield snapshot(2, `${to} is new: go there from ${v}.`, [
        { role: 'visit', ids: [vertex(v)] },
        { role: 'push', ids: [vertex(to), edge] },
      ])
      yield* search(to)
    }
    path.pop()
    yield snapshot(3, `Nothing new around ${v}: go back.`, [{ role: 'pop', ids: [vertex(v)] }])
  }

  yield* search(start)
  yield snapshot(4, `Done: ${order.join(', ')}.${unreached(vertices, marked)}`, [], true)
}

/** @param {{vertices: string[], edges: {a: string, b: string, weight: number}[], start: string}} input weights >= 0 */
export function* dijkstra(input) {
  const { vertices, start } = input
  const metrics = { visits: 0, comparisons: 0, writes: 0 }
  const dist = Object.fromEntries(vertices.map((v) => [v, null])) // null is infinity
  const settled = new Set()
  const { near, order, tree, snapshot } = walk(input, metrics, () => ({ dist: { ...dist } }))
  const best = {} // vertex to the edge that gave its dist

  dist[start] = 0
  yield snapshot(0, `${start} is 0 away; every other vertex is infinitely far.`, [{ role: 'visit', ids: [vertex(start)] }])

  for (;;) {
    let v = null
    for (const candidate of vertices) {
      if (settled.has(candidate) || dist[candidate] === null) continue
      if (v === null || dist[candidate] < dist[v]) v = candidate
    }
    if (v === null) break
    settled.add(v)
    order.push(v)
    metrics.visits++
    if (best[v]) tree.push(best[v])
    yield snapshot(2, `${v} is the nearest unsettled vertex, at ${dist[v]}.`, [{ role: 'found', ids: [vertex(v)] }])
    for (const { to, edge, weight } of near.get(v)) {
      if (settled.has(to)) continue
      const through = dist[v] + weight
      const old = dist[to]
      metrics.comparisons++
      const better = old === null || through < old
      if (better) {
        dist[to] = through
        best[to] = edge
        metrics.writes++
      }
      yield snapshot(
        4,
        better
          ? `${to} through ${v}: ${through}, better than ${old ?? 'infinity'}.`
          : `${to} through ${v}: ${through}, not better than ${old}.`,
        [{ role: 'found', ids: [vertex(v)] }, { role: better ? 'relax' : 'compare', ids: [vertex(to), edge] }],
      )
    }
  }
  yield snapshot(5, `Every reachable vertex is settled.${unreached(vertices, settled)}`, [], true)
}
