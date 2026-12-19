// The inputs of the algorithms that do not take a plain array: fields, presets and validation. Pure.
import { MAX_VALUE, MIN_VALUE } from './parseInput.js'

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

export const structureInputs = {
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
