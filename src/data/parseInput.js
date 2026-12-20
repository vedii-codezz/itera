// Reads what the user typed in Input Studio. Pure, and never throws.

export const MAX_VALUES = 48
export const MIN_VALUE = -999
export const MAX_VALUE = 999
/** The arrays of the Visualizer and Race Mode (the Redesign Guide). */
export const LAB_LIMITS = Object.freeze({ min: -99, max: 99, minLength: 2, maxLength: 18 })
/** Approach Sketch: short enough to read cell by cell. */
export const SKETCH_LIMITS = Object.freeze({ min: -20, max: 20, minLength: 2, maxLength: 8 })
const WIDE = { min: MIN_VALUE, max: MAX_VALUE, minLength: 1, maxLength: MAX_VALUES }

/** Values separated by commas, spaces or both; empty pieces are ignored. */
export const splitValues = (text) =>
  String(text ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)

const short = (token) => (token.length > 12 ? `${token.slice(0, 12)}…` : token)
const isWhole = (token) => /^[+-]?\d+$/.test(token)
const inRange = (value, { min, max }) => value >= min && value <= max
const toValue = (token) => Number(token) + 0 // "+ 0" turns -0 into 0
const range = ({ min, max }) => `${min} to ${max}`

/**
 * @param {string} text
 * @param {typeof WIDE} [limits]
 * @returns {{ok: true, values: number[]} | {ok: false, error: string}}
 */
export function parseValues(text, limits = WIDE) {
  const fail = (error) => ({ ok: false, error })
  const tokens = splitValues(text)
  if (tokens.length === 0) return fail('Enter at least one number.')

  const notWhole = tokens.findIndex((token) => !isWhole(token))
  if (notWhole >= 0) return fail(`Value ${notWhole + 1} ("${short(tokens[notWhole])}") is not a whole number.`)

  const values = tokens.map(toValue)
  const outside = values.findIndex((value) => !inRange(value, limits))
  if (outside >= 0) return fail(`Value ${outside + 1} ("${short(tokens[outside])}") is outside ${range(limits)}.`)

  if (values.length > limits.maxLength) return fail(`Too many values: ${values.length}. The most is ${limits.maxLength}.`)
  if (values.length < limits.minLength) return fail(`Enter at least ${limits.minLength} values.`)
  return { ok: true, values }
}

/**
 * The Binary Search target: one value, with the same rules.
 *
 * @param {string} text
 * @param {typeof WIDE} [limits]
 * @returns {{ok: true, target: number} | {ok: false, error: string}}
 */
export function parseTarget(text, limits = WIDE) {
  const token = String(text ?? '').trim()
  if (!token) return { ok: false, error: 'Enter a target.' }
  if (!isWhole(token) || !inRange(toValue(token), limits)) {
    return { ok: false, error: `The target must be one whole number from ${range(limits)}.` }
  }
  return { ok: true, target: toValue(token) }
}
