import { randomValues } from './randomValues.js'

/** A new order of the same values (Fisher-Yates). */
export function shuffled(values, random = Math.random) {
  const out = [...values]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** New values with a target that is among them, so that a search stays meaningful. */
export function randomSearch(random = Math.random) {
  const values = randomValues()
  return { values, target: values[Math.floor(random() * values.length)] }
}
