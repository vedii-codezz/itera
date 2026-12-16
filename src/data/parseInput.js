// Reads what the user typed in Input Studio. Pure, and never throws.

export const MAX_VALUES = 48
export const MIN_VALUE = -999
export const MAX_VALUE = 999

/** Values separated by commas, spaces or both; empty pieces are ignored. */
export const splitValues = (text) =>
  String(text ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)

const short = (token) => (token.length > 12 ? `${token.slice(0, 12)}…` : token)
const isWhole = (token) => /^[+-]?\d+$/.test(token)
const inRange = (value) => value >= MIN_VALUE && value <= MAX_VALUE
const toValue = (token) => Number(token) + 0 // "+ 0" turns -0 into 0
const RANGE = `${MIN_VALUE} to ${MAX_VALUE}`

/**
 * @param {string} text
 * @returns {{ok: true, values: number[]} | {ok: false, error: string}}
 */
export function parseValues(text) {
  const fail = (error) => ({ ok: false, error })
  const tokens = splitValues(text)
  if (tokens.length === 0) return fail('Enter at least one number.')

  const notWhole = tokens.findIndex((token) => !isWhole(token))
  if (notWhole >= 0) return fail(`Value ${notWhole + 1} ("${short(tokens[notWhole])}") is not a whole number.`)

  const values = tokens.map(toValue)
  const outside = values.findIndex((value) => !inRange(value))
  if (outside >= 0) return fail(`Value ${outside + 1} ("${short(tokens[outside])}") is outside ${RANGE}.`)

  if (values.length > MAX_VALUES) return fail(`Too many values: ${values.length}. The most is ${MAX_VALUES}.`)
  return { ok: true, values }
}

/**
 * The Binary Search target: one value, with the same rules.
 *
 * @param {string} text
 * @returns {{ok: true, target: number} | {ok: false, error: string}}
 */
export function parseTarget(text) {
  const token = String(text ?? '').trim()
  if (!token) return { ok: false, error: 'Enter a target.' }
  if (!isWhole(token) || !inRange(toValue(token))) {
    return { ok: false, error: `The target must be one whole number from ${RANGE}.` }
  }
  return { ok: true, target: toValue(token) }
}
