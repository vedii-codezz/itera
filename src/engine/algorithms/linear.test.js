import { describe, expect, test } from 'vitest'
import { defaultInput, MAX_ITEMS, structureInputs } from '../../data/structureInputs.js'
import { buildRun } from '../buildRun.js'
import { linkedList, queue, stack } from './linear.js'

const run = (generator, operations) => buildRun(generator(operations)).snapshots
const values = (snapshot) => snapshot.data.nodes.map((n) => n.value)
/** The list followed from its head, not in drawing order. */
function followed({ data }) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]))
  const out = []
  for (let id = data.head; id !== null; id = byId.get(id).next) out.push(byId.get(id).value)
  return out
}
const parsed = (kind, text) => structureInputs[kind].parse({ operations: text })

/** The same operations on a plain array. */
function reference(operations) {
  let list = []
  for (const { op, value } of operations) {
    if (op === 'push' || op === 'enqueue' || op === 'addTail') list.push(value)
    else if (op === 'addHead') list.unshift(value)
    else if (op === 'pop') list.pop()
    else if (op === 'dequeue') list.shift()
    else if (op === 'remove' && list.includes(value)) list.splice(list.indexOf(value), 1)
    else if (op === 'reverse') list = list.reverse()
  }
  return list
}

describe.each([
  ['stack', stack, 'stack-operations', values],
  ['queue', queue, 'queue-operations', values],
  ['linked list', linkedList, 'list-operations', followed],
])('%s', (_, generator, kind, read) => {
  test.each(structureInputs[kind].presets)('matches a plain array on the $name preset', ({ id }) => {
    const { value } = defaultInput(kind, id)
    expect(read(run(generator, value).at(-1))).toEqual(reference(value))
  })

  test('handles no operations', () => {
    const [only, ...rest] = run(generator, [])
    expect(rest).toEqual([])
    expect(only.done).toBe(true)
    expect(read(only)).toEqual([])
  })
})

test('removing from an empty structure says so and changes nothing', () => {
  expect(run(stack, [{ op: 'pop' }])[0].explanation).toBe('There is nothing to pop.')
  expect(run(queue, [{ op: 'dequeue' }])[0].explanation).toBe('There is nothing to dequeue.')
  expect(followed(run(linkedList, [{ op: 'remove', value: 1 }, { op: 'reverse' }]).at(-1))).toEqual([])
})

test('duplicates keep separate ids, and remove takes the first', () => {
  const { value } = parsed('list-operations', 'addTail 5, addTail 3, addTail 5, remove 5')
  const last = run(linkedList, value).at(-1)
  expect(followed(last)).toEqual([3, 5])
  expect(new Set(last.data.nodes.map((n) => n.id)).size).toBe(2)
})

test('counts visits and writes by hand', () => {
  // addHead (2 writes); addTail walks past nothing and links (1); find visits both nodes.
  const { value } = parsed('list-operations', 'addHead 1, addTail 2, find 2')
  expect(run(linkedList, value).at(-1).metrics).toEqual({ visits: 2, writes: 3 })
})

describe('operation input', () => {
  test('reads words in any case, separated by commas or lines', () => {
    expect(parsed('stack-operations', 'PUSH 4\n peek ; Pop').value).toEqual([
      { op: 'push', value: 4 },
      { op: 'peek' },
      { op: 'pop' },
    ])
  })

  test.each([
    ['', /at least one/],
    ['shove 1', /is not one of/],
    ['push', /needs one whole number/],
    ['push 1.5', /needs one whole number/],
    ['push 1000', /needs one whole number/],
    ['pop 3', /takes no number/],
    [Array(17).fill('pop').join(','), /Too many operations/],
    [Array(MAX_ITEMS + 1).fill('push 1').join(','), /more than 12 values/],
  ])('rejects "%s"', (text, message) => {
    const result = parsed('stack-operations', text)
    expect(result.ok).toBe(false)
    expect(result.errors.operations).toMatch(message)
  })
})
