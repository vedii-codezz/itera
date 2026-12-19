// A binary search tree built from a list of values: the four traversals, and insertion step by step.

export const traversalPseudocode = [
  'preorder: visit, then left, then right',
  'inorder: left, then visit, then right',
  'postorder: left, then right, then visit',
  'level order: take from a queue, visit, add the children',
  'done',
]

export const bstInsertPseudocode = [
  'insert(x): node = root',
  '  if x < node.value: node = node.left',
  '  else if x > node.value: node = node.right',
  '  else: x is already there, stop',
  '  at an empty place: attach x',
  'done',
]

/**
 * Adds a value to a tree kept as a map of value to {left, right}. Values are unique, so a value is
 * also its node's name. Returns the values passed on the way down.
 */
function insert(tree, value) {
  const passed = []
  let at = tree.root
  while (at !== null && at !== value) {
    passed.push(at)
    at = value < at ? tree.nodes.get(at).left : tree.nodes.get(at).right
  }
  if (at === null) {
    tree.nodes.set(value, { left: null, right: null })
    const parent = passed.at(-1)
    if (parent === undefined) tree.root = value
    else tree.nodes.get(parent)[value < parent ? 'left' : 'right'] = value
  }
  return { passed, added: at === null }
}

const empty = () => ({ root: null, nodes: new Map() })

/** The tree all the values make, for the drawing: where each value will stand and how deep it goes. */
function shape(values) {
  const tree = empty()
  let depth = 0
  for (const value of values) depth = Math.max(depth, insert(tree, value).passed.length + 1)
  return { tree, depth, order: [...tree.nodes.keys()].sort((a, b) => a - b) }
}

const id = (value) => `n${value}`
const at = (role, values) => ({ role, ids: values.map(id) })

const snapshotter = (tree, { order, depth }, out, metrics) => (line, explanation, highlights = [], done = false) => ({
  kind: 'tree',
  data: {
    root: tree.root,
    nodes: [...tree.nodes].map(([value, { left, right }]) => ({ value, left, right })),
    order,
    depth,
    out: [...out],
  },
  highlights,
  line,
  explanation,
  metrics: { ...metrics },
  done,
})

/** @param {{values: number[]}} input */
export function* treeTraversals({ values }) {
  const plan = shape(values)
  const { tree } = plan
  const out = []
  const metrics = { visits: 0 }
  const snapshot = snapshotter(tree, plan, out, metrics)

  function* visit(line, name, value) {
    out.push(value)
    metrics.visits++
    yield snapshot(line, `${name}: visit ${value}.`, [at('visit', [value])])
  }

  function* depthFirst(value, line, name) {
    if (value === null) return
    const { left, right } = tree.nodes.get(value)
    if (line === 0) yield* visit(line, name, value)
    yield* depthFirst(left, line, name)
    if (line === 1) yield* visit(line, name, value)
    yield* depthFirst(right, line, name)
    if (line === 2) yield* visit(line, name, value)
  }

  for (const [line, name] of ['Preorder', 'Inorder', 'Postorder'].entries()) {
    out.length = 0
    yield snapshot(line, `${name} starts at the root.`)
    yield* depthFirst(tree.root, line, name)
  }

  out.length = 0
  yield snapshot(3, 'Level order starts with the root in the queue.')
  const queue = tree.root === null ? [] : [tree.root]
  while (queue.length > 0) {
    const value = queue.shift()
    const { left, right } = tree.nodes.get(value)
    queue.push(...[left, right].filter((child) => child !== null))
    yield* visit(3, 'Level order', value)
  }
  yield snapshot(4, 'All four orders are done.', [], true)
}

/** @param {{values: number[]}} input inserted left to right */
export function* bstInsert({ values }) {
  const plan = shape(values)
  const tree = empty()
  const out = []
  const metrics = { comparisons: 0, writes: 0 }
  const snapshot = snapshotter(tree, plan, out, metrics)

  for (const value of values) {
    const { passed, added } = insert(tree, value)
    // The new node is already in the map; leave it out of the picture until the walk reaches its place.
    const hidden = added ? tree.nodes.get(value) : null
    const parent = passed.at(-1)
    const side = value < parent ? 'left' : 'right'
    if (added) {
      tree.nodes.delete(value)
      if (parent === undefined) tree.root = null
      else tree.nodes.get(parent)[side] = null
    }
    for (const node of passed) {
      metrics.comparisons++
      const smaller = value < node
      yield snapshot(smaller ? 1 : 2, `${value} is ${smaller ? 'smaller' : 'larger'} than ${node}: go ${smaller ? 'left' : 'right'}.`, [
        at('compare', [node]),
      ])
    }
    if (added) {
      tree.nodes.set(value, hidden)
      if (parent === undefined) tree.root = value
      else tree.nodes.get(parent)[side] = value
      metrics.writes++
      yield snapshot(4, parent === undefined ? `${value} becomes the root.` : `${value} is attached ${side} of ${parent}.`, [
        at('push', [value]),
      ])
    } else {
      metrics.comparisons++
      yield snapshot(3, `${value} is already in the tree.`, [at('found', [value])])
    }
  }
  yield snapshot(5, `Done: ${tree.nodes.size} ${tree.nodes.size === 1 ? 'node' : 'nodes'}.`, [], true)
}
