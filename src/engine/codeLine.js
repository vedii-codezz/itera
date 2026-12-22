/**
 * The line of real code (0-based) that a pseudocode line points at.
 * A line with no match of its own gets the nearest mapped one before it, else the nearest after it.
 * Never throws: a missing or broken map gives null, so nothing is highlighted.
 *
 * @param {{source: string, map: (number|null)[]} | undefined} code one language of an entry's `code`
 * @param {number | null | undefined} line index into the pseudocode
 * @returns {number | null}
 */
export function codeLineFor(code, line) {
  if (!code || !Array.isArray(code.map) || typeof code.source !== 'string' || !Number.isInteger(line)) return null
  const count = code.source.split('\n').length
  const valid = (i) => Number.isInteger(code.map[i]) && code.map[i] >= 0 && code.map[i] < count
  const start = Math.min(Math.max(line, 0), code.map.length - 1)
  for (let i = start; i >= 0; i--) if (valid(i)) return code.map[i]
  for (let i = start + 1; i < code.map.length; i++) if (valid(i)) return code.map[i]
  return null
}
