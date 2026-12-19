// Pure: turns a structure snapshot into shapes, in pixels. The same item keeps the same id from step
// to step, so its particles travel with it.

const PAD = 12

/** @typedef {{type: 'box', x: number, y: number, w: number, h: number, label?: string, role?: string}
 *            | {type: 'node', x: number, y: number, r: number, label?: string, role?: string}
 *            | {type: 'line', from: [number, number], to: [number, number], label?: string, role?: string}} Item */
/** @typedef {{items: Record<string, Item>, notes: {x: number, y: number, text: string}[], height: number}} Layout */

/** The role and the pointer name of every marked id. */
function marks(highlights) {
  const roles = {}
  const names = {}
  for (const { role, ids, label } of highlights) {
    for (const id of ids) {
      roles[id] = role
      if (label) (names[id] ??= []).push(label)
    }
  }
  return { roles, names }
}

// A stack grows upwards from the floor; the top is named.
function stack({ nodes, size }, width, { roles }) {
  const rows = Math.max(size, 1)
  const w = Math.min(120, width / 3)
  const step = 30
  const floor = PAD + rows * step
  const items = { floor: { type: 'line', from: [width / 2 - w / 2 - 8, floor + 2], to: [width / 2 + w / 2 + 8, floor + 2] } }
  const notes = []
  nodes.forEach((node, i) => {
    const y = floor - step / 2 - i * step
    items[node.id] = { type: 'box', x: width / 2, y, w, h: step - 8, label: String(node.value), role: roles[node.id] }
    if (i === nodes.length - 1) notes.push({ x: width / 2 + w / 2 + 28, y: y + 4, text: 'top' })
  })
  return { items, notes, height: floor + PAD }
}

// A queue stands in one row, the front on the left.
function queue({ nodes, size }, width, { roles }) {
  const step = Math.min(56, (width - 2 * PAD) / Math.max(size, 1))
  const items = {}
  const notes = []
  nodes.forEach((node, i) => {
    const x = PAD + step / 2 + i * step
    items[node.id] = { type: 'box', x, y: 60, w: step - 6, h: 40, label: String(node.value), role: roles[node.id] }
  })
  if (nodes.length > 0) {
    notes.push({ x: PAD + step / 2, y: 26, text: 'front' })
    // One node is both ends.
    const x = PAD + step / 2 + (nodes.length - 1) * step
    notes.push({ x, y: nodes.length > 1 ? 26 : 100, text: 'back' })
  }
  return { items, notes, height: 112 }
}

// A linked list: nodes joined by their `next` arrows, wrapping to further rows when narrow.
function list({ nodes, head, size }, width, { roles, names }) {
  const perRow = Math.max(Math.min(size, Math.floor((width - 2 * PAD) / 56)), 1)
  const step = (width - 2 * PAD) / perRow
  const rowHeight = 84
  const r = 17
  const at = (i) => [PAD + step / 2 + (i % perRow) * step, 40 + Math.floor(i / perRow) * rowHeight]
  const where = new Map(nodes.map((node, i) => [node.id, i]))
  const items = {}
  const notes = []
  nodes.forEach((node, i) => {
    const [x, y] = at(i)
    items[node.id] = { type: 'node', x, y, r, label: String(node.value), role: roles[node.id] }
    const text = [node.id === head ? 'head' : null, ...(names[node.id] ?? [])].filter(Boolean)
    if (text.length > 0) notes.push({ x, y: y + r + 16, text: text.join(' ') })
    if (node.next !== null && where.has(node.next)) {
      const [nx, ny] = at(where.get(node.next))
      const length = Math.hypot(nx - x, ny - y)
      const [ux, uy] = [(nx - x) / length, (ny - y) / length]
      const end = [nx - ux * (r + 3), ny - uy * (r + 3)]
      // A backward arrow runs a little higher, so that it can be told from a forward one.
      const lift = nx < x && ny === y ? -10 : 0
      items[`${node.id}>`] = { type: 'line', from: [x + ux * (r + 3), y + uy * (r + 3) + lift], to: [end[0], end[1] + lift] }
      for (const [side, angle] of [['a', 2.6], ['b', -2.6]]) {
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        items[`${node.id}>${side}`] = {
          type: 'line',
          from: [end[0], end[1] + lift],
          to: [end[0] + 7 * (ux * cos - uy * sin), end[1] + lift + 7 * (ux * sin + uy * cos)],
        }
      }
    }
  })
  const rows = Math.ceil(Math.max(size, 1) / perRow)
  return { items, notes, height: rows * rowHeight }
}

// A hash table as columns: one per bucket, its chain hanging below. Two Sum adds its array on top.
function hash({ buckets, size, row }, width, { roles }) {
  const step = (width - 2 * PAD) / buckets.length
  const w = Math.min(step - 6, 64)
  const items = {}
  const notes = []
  const top = row ? 60 : 0
  if (row) {
    const rowStep = Math.min(56, (width - 2 * PAD) / Math.max(row.length, 1))
    row.forEach((node, i) => {
      const x = PAD + rowStep / 2 + i * rowStep
      items[node.id] = { type: 'box', x, y: 30, w: rowStep - 4, h: 28, label: String(node.value), role: roles[node.id] }
    })
  }
  buckets.forEach((chain, b) => {
    const x = PAD + step / 2 + b * step
    const head = `b${b}`
    items[head] = { type: 'line', from: [x - w / 2, top + 30], to: [x + w / 2, top + 30], role: roles[head] }
    notes.push({ x, y: top + 20, text: String(b) })
    chain.forEach((node, i) => {
      items[node.id] = { type: 'box', x, y: top + 50 + i * 30, w, h: 22, label: String(node.value), role: roles[node.id] }
    })
  })
  return { items, notes, height: top + 40 + Math.max(size, 1) * 30 }
}

// A table of cells with a name on every row and column. A single row without a name wraps.
function table({ rows, cols, cells }, width, { roles }) {
  const flat = rows.length === 1
  const left = flat ? 0 : 30
  const perRow = flat ? Math.min(cols.length, Math.floor((width - 2 * PAD) / 34)) : cols.length
  const w = Math.min((width - 2 * PAD - left) / perRow, 44)
  const h = flat ? 30 : 26
  const bandHeight = flat ? h + 26 : h
  const items = {}
  const notes = []
  cells.forEach((row, r) => {
    if (!flat) notes.push({ x: PAD + left / 2, y: 40 + r * h + 4, text: rows[r] || '-' })
    row.forEach((value, c) => {
      const x = PAD + left + w / 2 + (c % perRow) * w
      const y = 40 + r * h + Math.floor(c / perRow) * bandHeight
      const id = `c${r}-${c}`
      items[id] = { type: 'box', x, y, w: w - 3, h: h - 4, label: value === null ? '' : String(value), role: roles[id], dim: true }
      if (r === 0) notes.push({ x, y: y - h / 2 - 3, text: cols[c] || '-' })
    })
  })
  const bands = Math.ceil(cols.length / perRow)
  return { items, notes, height: 40 + rows.length * h + (bands - 1) * bandHeight }
}

// A binary tree: a value's column is its rank among all the values, so that nodes never move.
function tree({ root, nodes, order, depth, out }, width, { roles }) {
  const step = (width - 2 * PAD) / Math.max(order.length, 1)
  const r = Math.max(Math.min(step / 2 - 1, 17), 10)
  const rowHeight = 46
  const byValue = new Map(nodes.map((node) => [node.value, node]))
  const items = {}
  const x = (value) => PAD + step / 2 + order.indexOf(value) * step
  const place = (value, level) => {
    const [px, py] = [x(value), 24 + level * rowHeight]
    const id = `n${value}`
    items[id] = { type: 'node', x: px, y: py, r, label: String(value), role: roles[id] }
    const { left, right } = byValue.get(value)
    for (const child of [left, right]) {
      if (child === null) continue
      const [cx, cy] = [x(child), py + rowHeight]
      const length = Math.hypot(cx - px, cy - py)
      const [ux, uy] = [(cx - px) / length, (cy - py) / length]
      items[`e${child}`] = { type: 'line', from: [px + ux * r, py + uy * r], to: [cx - ux * r, cy - uy * r], dim: true }
      place(child, level + 1)
    }
  }
  if (root !== null) place(root, 0)

  // The values visited so far, in order, wrapping to further rows.
  const top = 24 + Math.max(depth, 1) * rowHeight
  const perRow = Math.max(Math.floor((width - 2 * PAD) / 34), 1)
  out.forEach((value, i) => {
    const id = `o${i}`
    items[id] = { type: 'box', x: PAD + 17 + (i % perRow) * 34, y: top + Math.floor(i / perRow) * 30, w: 30, h: 24, label: String(value), dim: true }
  })
  const rows = Math.ceil(order.length / perRow)
  return { items, notes: [], height: top + rows * 30 }
}

// A graph: the vertices on a circle, in the order they were first named.
function graph({ vertices, edges, order, queue, stack: path, dist }, width, { roles }) {
  const r = 17
  const radius = Math.max(Math.min((width - 2 * PAD) / 2 - r - 8, 150), 60)
  const centre = [width / 2, radius + r + 22]
  const where = new Map(
    vertices.map((name, i) => {
      const angle = (2 * Math.PI * i) / vertices.length - Math.PI / 2
      return [name, [centre[0] + radius * Math.cos(angle), centre[1] + radius * Math.sin(angle)]]
    }),
  )
  const items = {}
  const notes = []
  edges.forEach(({ a, b, weight }, i) => {
    const [ax, ay] = where.get(a)
    const [bx, by] = where.get(b)
    const length = Math.hypot(bx - ax, by - ay)
    const [ux, uy] = [(bx - ax) / length, (by - ay) / length]
    const id = `e${i}`
    items[id] = {
      type: 'line',
      from: [ax + ux * r, ay + uy * r],
      to: [bx - ux * r, by - uy * r],
      // Off centre, so that the weights of crossing edges do not sit on each other.
      ...(weight === undefined ? {} : { label: String(weight), labelAt: 0.38 }),
      role: roles[id],
      dim: true,
    }
  })
  for (const name of vertices) {
    const [x, y] = where.get(name)
    const id = `v${name}`
    items[id] = { type: 'node', x, y, r, label: name, role: roles[id] }
    // The distance sits outside the circle, away from the edges.
    if (dist) {
      const [dx, dy] = [(x - centre[0]) / radius, (y - centre[1]) / radius]
      notes.push({ x: x + dx * (r + 14), y: y + dy * (r + 12) + 4, text: dist[name] === null ? '∞' : String(dist[name]) })
    }
  }
  const floor = centre[1] + radius + r + 34
  const waiting = queue ? ['Queue', queue] : path ? ['Stack', path] : null
  if (waiting) notes.push({ x: width / 2, y: floor, text: `${waiting[0]}: ${waiting[1].join(' ') || 'empty'}` })
  notes.push({ x: width / 2, y: floor + 20, text: `${dist ? 'Settled' : 'Visited'}: ${order.join(' ') || 'none'}` })
  return { items, notes, height: floor + 30 }
}

const KINDS = { stack, queue, list, hash, table, tree, graph }

/**
 * @param {{kind: string, data: object, highlights: readonly {role: string, ids: string[], label?: string}[]}} snapshot
 * @param {number} width in pixels
 * @returns {Layout}
 */
export function layoutStructure({ kind, data, highlights }, width) {
  return KINDS[kind](data, width, marks(highlights))
}
