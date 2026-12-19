// The inputs of the algorithms that do not take a plain array: fields, presets and validation. Pure.
import { MAX_VALUE, MIN_VALUE, parseTarget, parseValues } from './parseInput.js'

export const MAX_OPERATIONS = 16
export const MAX_ITEMS = 12

const fail = (name, message) => ({ ok: false, errors: { [name]: message } })
const short = (token) => (token.length > 16 ? `${token.slice(0, 16)}…` : token)

/** A whole number in the Input Studio range, or null. */
function wholeNumber(token) {
  if (!/^[+-]?\d+$/.test(token)) return null
  const value = Number(token) + 0
  return value >= MIN_VALUE && value <= MAX_VALUE ? value : null
}

/**
 * "push 4, pop" to [{op: 'push', value: 4}, {op: 'pop'}]. `words` maps each operation to whether it
 * takes a number; `adds` and `removes` name those that change the size, to keep it within MAX_ITEMS.
 */
function parseOperations(text, words, { adds, removes }) {
  const lines = String(text ?? '')
    .split(/[,;\n]+/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length === 0) return fail('operations', 'Enter at least one operation.')
  if (lines.length > MAX_OPERATIONS) return fail('operations', `Too many operations: ${lines.length}. The most is ${MAX_OPERATIONS}.`)

  const value = []
  let size = 0
  for (const [i, line] of lines.entries()) {
    const [word, ...rest] = line.split(/\s+/)
    const op = Object.keys(words).find((w) => w.toLowerCase() === word.toLowerCase())
    const where = `Operation ${i + 1} ("${short(line)}")`
    if (!op) return fail('operations', `${where} is not one of: ${Object.keys(words).join(', ')}.`)
    if (!words[op]) {
      if (rest.length > 0) return fail('operations', `${where}: ${op} takes no number.`)
      value.push({ op })
    } else {
      const number = rest.length === 1 ? wholeNumber(rest[0]) : null
      if (number === null) return fail('operations', `${where}: ${op} needs one whole number from ${MIN_VALUE} to ${MAX_VALUE}.`)
      value.push({ op, value: number })
    }
    // shortcut: a remove that finds nothing still counts down, so the limit can be passed by one or two.
    if (adds.includes(op)) size++
    if (removes.includes(op)) size = Math.max(size - 1, 0)
    if (size > MAX_ITEMS) return fail('operations', `${where} would hold more than ${MAX_ITEMS} values at once.`)
  }
  return { ok: true, value }
}

const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join(', ')
const operations = (label, presets, words, sizes) => ({
  fields: [{ name: 'operations', label: `${label}, comma separated, at most ${MAX_OPERATIONS}` }],
  presets: presets.map(([id, name, text]) => ({ id, name, fields: { operations: text } })),
  parse: ({ operations: text }) => parseOperations(text, words, sizes),
})

/** An array of at most MAX_ITEMS values and a target, with the Input Studio rules for both. */
function parseTwoSum({ values, target }) {
  const list = parseValues(values)
  const wanted = parseTarget(target)
  const errors = {}
  if (!list.ok) errors.values = list.error
  else if (list.values.length > MAX_ITEMS) errors.values = `Too many values: ${list.values.length}. The most is ${MAX_ITEMS}.`
  if (!wanted.ok) errors.target = wanted.error
  if (errors.values || errors.target) return { ok: false, errors }
  return { ok: true, value: { values: list.values, target: wanted.target } }
}

/** A whole number from low to high, or null. */
function between(text, low, high) {
  const value = wholeNumber(String(text ?? '').trim())
  return value !== null && value >= low && value <= high ? value : null
}

const MAX_TERM = 15
const MAX_BAG = 8
const MAX_WEIGHT = 12
const MAX_WORTH = 30
export const MAX_LETTERS = 12

function parseTerm(fields) {
  const n = between(fields.n, 0, MAX_TERM)
  return n === null ? fail('n', `n must be a whole number from 0 to ${MAX_TERM}.`) : { ok: true, value: { n } }
}

/** "2:3, 3:4" as weight:value pairs, and a capacity. */
function parseKnapsack(fields) {
  const tokens = String(fields.items ?? '').split(/[\s,]+/).filter(Boolean)
  const errors = {}
  const items = []
  if (tokens.length === 0) errors.items = 'Enter at least one item as weight:value.'
  else if (tokens.length > MAX_BAG) errors.items = `Too many items: ${tokens.length}. The most is ${MAX_BAG}.`
  else {
    for (const [i, token] of tokens.entries()) {
      const [w, v, ...rest] = token.split(':')
      const weight = between(w, 1, MAX_WEIGHT)
      const value = between(v, 1, MAX_WORTH)
      if (weight === null || value === null || rest.length > 0) {
        errors.items = `Item ${i + 1} ("${short(token)}") must be weight:value, weight 1 to ${MAX_WEIGHT}, value 1 to ${MAX_WORTH}.`
        break
      }
      items.push({ weight, value })
    }
  }
  const capacity = between(fields.capacity, 1, MAX_WEIGHT)
  if (capacity === null) errors.capacity = `The capacity must be a whole number from 1 to ${MAX_WEIGHT}.`
  return errors.items || errors.capacity ? { ok: false, errors } : { ok: true, value: { items, capacity } }
}

function parseWords(fields) {
  const errors = {}
  const value = {}
  for (const name of ['first', 'second']) {
    const word = String(fields[name] ?? '').trim()
    if (!/^[a-z0-9]+$/i.test(word)) errors[name] = 'Use letters and digits only, at least one.'
    else if (word.length > MAX_LETTERS) errors[name] = `Too long: ${word.length} characters. The most is ${MAX_LETTERS}.`
    value[name] = word
  }
  return errors.first || errors.second ? { ok: false, errors } : { ok: true, value }
}

const presetList = (list) => list.map(([id, name, fields]) => ({ id, name, fields }))

const MAX_NODES = 15
const MAX_KEY = 99

function parseTree(fields) {
  const tokens = String(fields.values ?? '').split(/[\s,]+/).filter(Boolean)
  if (tokens.length === 0) return fail('values', 'Enter at least one value.')
  if (tokens.length > MAX_NODES) return fail('values', `Too many values: ${tokens.length}. The most is ${MAX_NODES}.`)
  const values = tokens.map((token) => between(token, -MAX_KEY, MAX_KEY))
  const bad = values.indexOf(null)
  if (bad >= 0) return fail('values', `Value ${bad + 1} ("${short(tokens[bad])}") must be a whole number from -${MAX_KEY} to ${MAX_KEY}.`)
  return { ok: true, value: { values } }
}

const MAX_VERTICES = 12
const MAX_EDGES = 30
const MAX_COST = 99

/** "A-B, B-C, D" (with ":4" after each edge when weighted) and the vertex to start from. */
function parseGraph(fields, weighted) {
  const tokens = String(fields.edges ?? '').split(/[\s,;]+/).filter(Boolean)
  const form = weighted ? 'A-B:4' : 'A-B'
  if (tokens.length === 0) return fail('edges', `Enter at least one edge like ${form}, or a vertex name.`)
  const vertices = []
  const edges = []
  const seen = new Set()
  const note = (name) => vertices.includes(name) || vertices.push(name)
  for (const [i, token] of tokens.entries()) {
    const where = `Entry ${i + 1} ("${short(token)}")`
    const match = token.toUpperCase().match(/^([A-Z0-9]{1,2})(?:-([A-Z0-9]{1,2})(?::(\d+))?)?$/)
    if (!match) return fail('edges', `${where} must be like ${form}, with names of one or two letters or digits.`)
    const [, a, b, cost] = match
    note(a)
    if (b === undefined) continue
    note(b)
    if (a === b) return fail('edges', `${where} joins a vertex to itself.`)
    const key = [a, b].sort().join('-')
    if (seen.has(key)) return fail('edges', `${where} repeats an edge.`)
    seen.add(key)
    if (weighted) {
      const weight = between(cost, 0, MAX_COST)
      if (weight === null) return fail('edges', `${where} needs a weight from 0 to ${MAX_COST}, like ${form}.`)
      edges.push({ a, b, weight })
    } else {
      if (cost !== undefined) return fail('edges', `${where} has a weight; this search does not use weights.`)
      edges.push({ a, b })
    }
  }
  if (vertices.length > MAX_VERTICES) return fail('edges', `Too many vertices: ${vertices.length}. The most is ${MAX_VERTICES}.`)
  if (edges.length > MAX_EDGES) return fail('edges', `Too many edges: ${edges.length}. The most is ${MAX_EDGES}.`)
  const start = String(fields.start ?? '').trim().toUpperCase()
  if (!vertices.includes(start)) return fail('start', `The start must be one of: ${vertices.join(', ')}.`)
  return { ok: true, value: { vertices, edges, start } }
}

const graphInput = (weighted, presets) => ({
  fields: [
    { name: 'edges', label: `Edges like ${weighted ? 'A-B:4' : 'A-B'}, at most ${MAX_VERTICES} vertices and ${MAX_EDGES} edges` },
    { name: 'start', label: 'Start vertex' },
  ],
  presets: presetList(presets.map(([id, name, edges]) => [id, name, { edges, start: 'A' }])),
  parse: (fields) => parseGraph(fields, weighted),
})

export const structureInputs = {
  graph: graphInput(false, [
    ['basic', 'Two branches', 'A-B, A-C, B-D, C-E, D-E, E-F'],
    ['split', 'Disconnected', 'A-B, B-C, D-E'],
    ['largest', 'Largest', 'A-B, B-E, E-J, J-F, F-B, J-L, L-I, I-D, D-A, L-K, K-G, G-C, C-A, K-H, H-C'],
  ]),
  'weighted-graph': graphInput(true, [
    ['basic', 'Cheaper detour', 'A-B:4, A-C:1, C-B:2, B-D:5, C-D:8, D-E:3'],
    ['split', 'Disconnected', 'A-B:2, B-C:2, D-E:1'],
    ['largest', 'Largest', 'A-B:4, B-E:3, E-J:6, J-F:2, F-B:8, J-L:5, L-I:8, I-D:1, D-A:7, L-K:1, K-G:4, G-C:5, C-A:2, K-H:3, H-C:9'],
  ]),
  'tree-values': {
    fields: [{ name: 'values', label: `Values, inserted left to right, at most ${MAX_NODES}` }],
    presets: presetList([
      ['basic', 'Balanced', { values: '8, 3, 10, 1, 6, 14, 4' }],
      ['chain', 'One-sided', { values: '1, 2, 3, 4, 5, 6' }],
      ['repeats', 'Repeats', { values: '5, 3, 8, 3, 5, 9' }],
      ['largest', 'Largest', { values: '50, 25, 75, 12, 37, 62, 87, 6, 18, 31, 43, 56, 68, 81, 93' }],
    ]),
    parse: parseTree,
  },
  fibonacci: {
    fields: [{ name: 'n', label: `n, from 0 to ${MAX_TERM}` }],
    presets: presetList([
      ['basic', 'n = 8', { n: '8' }],
      ['small', 'n = 2', { n: '2' }],
      ['largest', 'Largest', { n: String(MAX_TERM) }],
    ]),
    parse: parseTerm,
  },
  knapsack: {
    fields: [
      { name: 'items', label: `Items as weight:value, at most ${MAX_BAG}` },
      { name: 'capacity', label: `Capacity, from 1 to ${MAX_WEIGHT}` },
    ],
    presets: presetList([
      ['basic', 'Four items', { items: '2:3, 3:4, 4:5, 5:6', capacity: '5' }],
      ['greedy', 'Greedy fails', { items: '6:30, 3:14, 4:16, 2:9', capacity: '10' }],
      ['largest', 'Largest', { items: '1:2, 2:3, 3:5, 4:7, 5:9, 6:11, 7:13, 8:15', capacity: String(MAX_WEIGHT) }],
    ]),
    parse: parseKnapsack,
  },
  lcs: {
    fields: [
      { name: 'first', label: `First word, at most ${MAX_LETTERS} characters` },
      { name: 'second', label: `Second word, at most ${MAX_LETTERS} characters` },
    ],
    presets: presetList([
      ['basic', 'stone, longest', { first: 'stone', second: 'longest' }],
      ['none', 'Nothing shared', { first: 'abc', second: 'xyz' }],
      ['largest', 'Largest', { first: 'abcabcabcabc', second: 'cbacbacbacba' }],
    ]),
    parse: parseWords,
  },
  'hash-operations': operations(
    'Operations (insert 10, find 10, remove 10)',
    [
      ['basic', 'Collisions', 'insert 15, insert 8, insert 22, insert 4, find 22, remove 8, find 8'],
      ['spread', 'No collisions', 'insert 0, insert 1, insert 2, insert 3, find 2'],
      ['largest', 'Largest', `${times(12, (i) => `insert ${i * 7}`)}, find 77, remove 0, find 0, insert 1`],
    ],
    { insert: true, find: true, remove: true },
    { adds: ['insert'], removes: ['remove'] },
  ),
  'two-sum': {
    fields: [
      { name: 'values', label: `Values, comma or space separated, at most ${MAX_ITEMS}` },
      { name: 'target', label: 'Target' },
    ],
    presets: [
      { id: 'basic', name: 'Pair found', fields: { values: '11, 2, 15, 7, 4', target: '9' } },
      { id: 'collisions', name: 'Collisions', fields: { values: '3, 10, 17, 24, 5', target: '29' } },
      { id: 'none', name: 'No pair', fields: { values: '1, 2, 3, 4, 5', target: '20' } },
      { id: 'largest', name: 'Largest', fields: { values: times(12, (i) => i * 7), target: '999' } },
    ],
    parse: parseTwoSum,
  },
  'stack-operations': operations(
    'Operations (push 4, pop, peek)',
    [
      ['basic', 'Push and pop', 'push 4, push 9, push 2, peek, pop, pop, push 7, pop'],
      ['empty', 'Pop when empty', 'pop, push 1, pop, pop'],
      ['largest', 'Largest', `${times(12, (i) => `push ${i * 7}`)}, pop, pop, pop, pop`],
    ],
    { push: true, pop: false, peek: false },
    { adds: ['push'], removes: ['pop'] },
  ),
  'queue-operations': operations(
    'Operations (enqueue 4, dequeue, peek)',
    [
      ['basic', 'Join and leave', 'enqueue 4, enqueue 9, enqueue 2, dequeue, enqueue 7, peek, dequeue, dequeue'],
      ['empty', 'Dequeue when empty', 'dequeue, enqueue 1, dequeue, dequeue'],
      ['largest', 'Largest', `${times(12, (i) => `enqueue ${i * 7}`)}, dequeue, dequeue, dequeue, dequeue`],
    ],
    { enqueue: true, dequeue: false, peek: false },
    { adds: ['enqueue'], removes: ['dequeue'] },
  ),
  'list-operations': operations(
    'Operations (addHead 4, addTail 9, find 9, remove 4, reverse)',
    [
      ['basic', 'Add and remove', 'addHead 4, addTail 9, addHead 2, addTail 7, find 9, remove 9, reverse'],
      ['missing', 'Value not there', 'addTail 1, addTail 2, find 5, remove 5'],
      ['largest', 'Largest', `${times(12, (i) => `addTail ${i * 7}`)}, reverse, find 0, remove 42, addHead 1`],
    ],
    { addHead: true, addTail: true, find: true, remove: true, reverse: false },
    { adds: ['addHead', 'addTail'], removes: ['remove'] },
  ),
}

/** The first preset of a kind, parsed: what an algorithm shows before anything is edited. */
export function defaultInput(kind, id) {
  const { presets, parse } = structureInputs[kind]
  const preset = presets.find((p) => p.id === id) ?? presets[0]
  return { name: preset.name, fields: preset.fields, value: parse(preset.fields).value }
}

/** Made once: a new object each time would build a new run on every render. */
export const defaultInputs = Object.fromEntries(Object.keys(structureInputs).map((kind) => [kind, defaultInput(kind)]))
