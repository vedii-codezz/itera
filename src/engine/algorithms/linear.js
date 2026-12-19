// Stack, queue and linked list: each runs a list of operations on one structure and shows every change.
// Every value gets an id that it keeps, so the view can follow it.

export const stackPseudocode = [
  'push(x): top = top + 1, a[top] = x',
  'pop(): if empty: report it',
  '  x = a[top], top = top - 1, return x',
  'peek(): return a[top]',
  'done',
]

export const queuePseudocode = [
  'enqueue(x): add x at the back',
  'dequeue(): if empty: report it',
  '  x = the front, front = the next one, return x',
  'peek(): return the front',
  'done',
]

export const linkedListPseudocode = [
  'addHead(x): node.next = head, head = node',
  'addTail(x): walk to the last node',
  '  last.next = node',
  'find(x): walk until value == x',
  'remove(x): walk until value == x',
  '  previous.next = node.next',
  'reverse(): at each node: node.next = previous',
  'done',
]

/** The most values the structure holds at once, so that its drawing keeps one scale. */
function largestSize(operations, adds, removes) {
  let size = 0
  let largest = 0
  for (const { op } of operations) {
    if (adds.includes(op)) largest = Math.max(largest, ++size)
    if (removes.includes(op)) size = Math.max(size - 1, 0)
  }
  return largest
}

// A stack and a queue differ in one thing: which end a value leaves from.
function* ends(operations, { kind, add, remove, front, lines, words }) {
  const nodes = []
  const size = largestSize(operations, [add], [remove])
  let count = 0
  let writes = 0
  let made = 0

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    kind,
    data: { nodes: nodes.map((node) => ({ ...node })), size },
    highlights,
    line,
    explanation,
    metrics: { operations: count, writes },
    done,
  })

  for (const { op, value } of operations) {
    count++
    const next = () => (front ? nodes[0] : nodes.at(-1))
    if (op === add) {
      const id = `n${made++}`
      nodes.push({ id, value })
      writes++
      yield snapshot(lines.add, `${words.add} ${value}.`, [{ role: words.addRole, ids: [id] }])
    } else if (nodes.length === 0) {
      yield snapshot(lines.empty, `There is nothing to ${op}.`)
    } else if (op === remove) {
      const node = next()
      yield snapshot(lines.take, `${node.value} is ${words.where}: it leaves next.`, [{ role: words.removeRole, ids: [node.id] }])
      if (front) nodes.shift()
      else nodes.pop()
      writes++
      yield snapshot(lines.take, `${words.removed} ${node.value}.`)
    } else {
      const node = next()
      yield snapshot(lines.peek, `peek reads ${node.value} and leaves it there.`, [{ role: 'found', ids: [node.id] }])
    }
  }
  yield snapshot(lines.done, `Done: ${nodes.length} ${nodes.length === 1 ? 'value' : 'values'} left.`, [], true)
}

/** @param {{op: 'push'|'pop'|'peek', value?: number}[]} operations */
export function stack(operations) {
  return ends(operations, {
    kind: 'stack',
    add: 'push',
    remove: 'pop',
    front: false,
    lines: { add: 0, empty: 1, take: 2, peek: 3, done: 4 },
    words: { add: 'Push', addRole: 'push', where: 'on top', removeRole: 'pop', removed: 'Popped' },
  })
}

/** @param {{op: 'enqueue'|'dequeue'|'peek', value?: number}[]} operations */
export function queue(operations) {
  return ends(operations, {
    kind: 'queue',
    add: 'enqueue',
    remove: 'dequeue',
    front: true,
    lines: { add: 0, empty: 1, take: 2, peek: 3, done: 4 },
    words: { add: 'Enqueue', addRole: 'enqueue', where: 'at the front', removeRole: 'pop', removed: 'Dequeued' },
  })
}

/** @param {{op: 'addHead'|'addTail'|'find'|'remove'|'reverse', value?: number}[]} operations */
export function* linkedList(operations) {
  // Drawn in this order, which stays the same while `reverse` turns the arrows around.
  let nodes = []
  let head = null
  let visits = 0
  let writes = 0
  let made = 0
  const size = largestSize(operations, ['addHead', 'addTail'], ['remove'])
  const node = (id) => nodes.find((n) => n.id === id)

  const snapshot = (line, explanation, highlights = [], done = false) => {
    const copy = nodes.map((n) => ({ ...n }))
    return {
      kind: 'list',
      data: { nodes: copy, head, size },
      highlights,
      line,
      explanation,
      metrics: { visits, writes },
      done,
    }
  }
  const at = (id, role, label) => ({ role, ids: [id], ...(label ? { label } : {}) })

  for (const { op, value } of operations) {
    if (op === 'addHead') {
      const fresh = { id: `n${made++}`, value, next: head }
      nodes.unshift(fresh)
      head = fresh.id
      writes += 2
      yield snapshot(0, `${value} becomes the head.`, [at(fresh.id, 'push')])
    } else if (op === 'addTail') {
      let last = head
      while (last !== null && node(last).next !== null) {
        visits++
        yield snapshot(1, `Walk past ${node(last).value}.`, [at(last, 'visit')])
        last = node(last).next
      }
      const fresh = { id: `n${made++}`, value, next: null }
      nodes.push(fresh)
      if (last === null) head = fresh.id
      else node(last).next = fresh.id
      writes++
      yield snapshot(2, `${value} is added at the end.`, [at(fresh.id, 'push')])
    } else if (op === 'reverse') {
      let previous = null
      let current = head
      while (current !== null) {
        const after = node(current).next
        node(current).next = previous
        visits++
        writes++
        yield snapshot(6, `Point ${node(current).value} back to ${previous === null ? 'nothing' : node(previous).value}.`, [
          at(current, 'visit', 'current'),
        ])
        previous = current
        current = after
      }
      head = previous
      // The head is drawn on the left again.
      nodes.reverse()
      writes++
      yield snapshot(6, 'The last node visited is the new head.', head === null ? [] : [at(head, 'found')])
    } else {
      // find and remove walk the same way.
      const line = op === 'find' ? 3 : 4
      let previous = null
      let current = head
      while (current !== null && node(current).value !== value) {
        visits++
        yield snapshot(line, `${node(current).value} is not ${value}: move on.`, [at(current, 'visit')])
        previous = current
        current = node(current).next
      }
      if (current === null) {
        yield snapshot(line, `${value} is not in the list.`)
        continue
      }
      visits++
      yield snapshot(line, `Found ${value}.`, [at(current, 'found')])
      if (op === 'remove') {
        const after = node(current).next
        if (previous === null) head = after
        else node(previous).next = after
        nodes = nodes.filter((n) => n.id !== current)
        writes++
        yield snapshot(5, `${value} is skipped over and gone.`, previous === null ? [] : [at(previous, 'found', 'previous')])
      }
    }
  }
  yield snapshot(7, 'Done.', [], true)
}
