// A hash table that chains keys in buckets, and Two Sum on top of one.

export const BUCKETS = 7
/** The bucket of a key. The extra "+ BUCKETS" keeps a negative key in range. */
export const hash = (key) => ((key % BUCKETS) + BUCKETS) % BUCKETS

export const hashTablePseudocode = [
  'bucket = key mod 7',
  'insert(key): if the bucket is taken: collision',
  '  walk the chain: if key is there, stop',
  '  add key at the end of the chain',
  'find(key): walk the chain',
  'remove(key): walk the chain',
  '  unlink key',
  'done',
]

export const twoSumPseudocode = [
  'for i = 0 to n - 1',
  '  need = target - a[i]',
  '  walk the bucket of need: if found, return both positions',
  '  add a[i] to its bucket',
  'return nothing',
  'done',
]

const emptyBuckets = () => Array.from({ length: BUCKETS }, () => [])
const copy = (buckets) => buckets.map((chain) => chain.map((node) => ({ ...node })))
const at = (ids, role) => ({ role, ids })

/** The longest chain the operations ever build, so that the drawing keeps one height. */
function longestChain(operations) {
  const table = emptyBuckets()
  let longest = 0
  for (const { op, value } of operations) {
    const chain = table[hash(value)]
    const i = chain.indexOf(value)
    if (op === 'insert' && i < 0) longest = Math.max(longest, chain.push(value))
    if (op === 'remove' && i >= 0) chain.splice(i, 1)
  }
  return longest
}

/** @param {{op: 'insert'|'find'|'remove', value: number}[]} operations */
export function* hashTable(operations) {
  const buckets = emptyBuckets()
  const size = longestChain(operations)
  let comparisons = 0
  let collisions = 0
  let made = 0

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    kind: 'hash',
    data: { buckets: copy(buckets), size },
    highlights,
    line,
    explanation,
    metrics: { comparisons, collisions },
    done,
  })

  for (const { op, value } of operations) {
    const b = hash(value)
    const chain = buckets[b]
    const bucket = `b${b}`
    yield snapshot(0, `${value} belongs in bucket ${b}.`, [at([bucket], 'visit')])
    if (op === 'insert' && chain.length > 0) {
      collisions++
      yield snapshot(1, `Collision: bucket ${b} is taken.`, [at([bucket, ...chain.map((n) => n.id)], 'collision')])
    }
    const line = { insert: 2, find: 4, remove: 5 }[op]
    let found = -1
    for (const [i, node] of chain.entries()) {
      comparisons++
      const same = node.value === value
      yield snapshot(line, same ? `Found ${value}.` : `${node.value} is not ${value}.`, [at([node.id], same ? 'found' : 'compare')])
      if (same) {
        found = i
        break
      }
    }
    if (op === 'insert') {
      if (found >= 0) {
        yield snapshot(2, `${value} is already there, so nothing is added.`, [at([chain[found].id], 'found')])
      } else {
        const node = { id: `n${made++}`, value }
        chain.push(node)
        yield snapshot(3, `${value} joins the chain of bucket ${b}.`, [at([node.id], 'push')])
      }
    } else if (found < 0) {
      yield snapshot(line, `${value} is not in the table.`, [at([bucket], 'visit')])
    } else if (op === 'remove') {
      chain.splice(found, 1)
      yield snapshot(6, `${value} is unlinked from the chain.`, [at([bucket], 'pop')])
    }
  }
  yield snapshot(7, 'Done.', [], true)
}

/**
 * The first pair, scanning left to right, that adds up to the target. One hash table of the values seen.
 *
 * @param {{values: number[], target: number}} input
 */
export function* twoSum({ values, target }) {
  const buckets = emptyBuckets()
  const row = values.map((value, i) => ({ id: `a${i}`, value }))
  // The longest chain if no pair is found, so that the drawing keeps one height.
  const size = Math.max(0, ...emptyBuckets().map((_, b) => values.filter((v) => hash(v) === b).length))
  let comparisons = 0
  let writes = 0

  const snapshot = (line, explanation, highlights = [], done = false) => ({
    kind: 'hash',
    data: { buckets: copy(buckets), size, row: row.map((node) => ({ ...node })) },
    highlights,
    line,
    explanation,
    metrics: { comparisons, writes },
    done,
  })

  for (const [i, value] of values.entries()) {
    const need = target - value
    const b = hash(need)
    yield snapshot(1, `${value} needs ${need} to make ${target}. Look in bucket ${b}.`, [
      at([`a${i}`], 'visit'),
      at([`b${b}`], 'visit'),
    ])
    for (const node of buckets[b]) {
      comparisons++
      const same = node.value === need
      yield snapshot(2, same ? `Found ${need}.` : `${node.value} is not ${need}.`, [
        at([`a${i}`], 'visit'),
        at([node.id], same ? 'found' : 'compare'),
      ])
      if (same) {
        const j = Number(node.id.slice(1))
        yield snapshot(5, `${need} + ${value} = ${target}: positions ${j} and ${i}.`, [at([`a${j}`, `a${i}`, node.id], 'found')], true)
        return
      }
    }
    const own = hash(value)
    const collides = buckets[own].length > 0
    // The stored node remembers where its value came from through its id.
    buckets[own].push({ id: `s${i}`, value })
    writes++
    yield snapshot(3, collides ? `Store ${value} in bucket ${own}: it collides and chains.` : `Store ${value} in bucket ${own}.`, [
      at([`s${i}`], collides ? 'collision' : 'push'),
    ])
  }
  yield snapshot(4, `No two values add up to ${target}.`, [], true)
}
